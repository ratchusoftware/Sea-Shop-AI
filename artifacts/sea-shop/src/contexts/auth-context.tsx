import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { User } from "@workspace/api-client-react";
import { getMe, loginUser, logoutUser, registerUser, setAuthTokenGetter } from "@workspace/api-client-react";
import { LoginInput, RegisterInput } from "@workspace/api-client-react";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (data: LoginInput) => Promise<void>;
  register: (data: RegisterInput) => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);
const AUTH_TOKEN_KEY = "sea-shop-auth-token";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const checkAuth = async () => {
    if (!localStorage.getItem(AUTH_TOKEN_KEY)) {
      setIsLoading(false);
      return;
    }

    try {
      const userData = await getMe();
      setUser(userData);
    } catch (error) {
      setUser(null);
      localStorage.removeItem(AUTH_TOKEN_KEY);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // The API returns a bearer token rather than a cookie. Register the
    // getter once so every generated query (including admin queries) uses it.
    setAuthTokenGetter(() => localStorage.getItem(AUTH_TOKEN_KEY));
    checkAuth();
  }, []);

  const login = async (data: LoginInput) => {
    try {
      const res = await loginUser(data);
      localStorage.setItem(AUTH_TOKEN_KEY, res.token);
      setUser(res.user);
      toast({ title: "Welcome back", description: "Successfully logged in." });
      if (res.user.role === "admin") {
        setLocation("/admin");
      } else {
        setLocation("/");
      }
    } catch (error: any) {
      toast({ title: "Login failed", description: error?.message || "Invalid credentials.", variant: "destructive" });
      throw error;
    }
  };

  const register = async (data: RegisterInput) => {
    try {
      const res = await registerUser(data);
      localStorage.setItem(AUTH_TOKEN_KEY, res.token);
      setUser(res.user);
      toast({ title: "Account created", description: "Welcome to Sea-Shop." });
      setLocation("/");
    } catch (error: any) {
      toast({ title: "Registration failed", description: error?.message || "Could not create account.", variant: "destructive" });
      throw error;
    }
  };

  const logout = async () => {
    try {
      await logoutUser();
      localStorage.removeItem(AUTH_TOKEN_KEY);
      setUser(null);
      toast({ title: "Logged out", description: "You have been successfully logged out." });
      setLocation("/login");
    } catch (error) {
      localStorage.removeItem(AUTH_TOKEN_KEY);
      setUser(null);
      setLocation("/login");
    }
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout, checkAuth }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
