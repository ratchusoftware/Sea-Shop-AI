import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { User } from "@workspace/api-client-react";
import { getMe, loginUser, logoutUser, registerUser } from "@workspace/api-client-react";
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

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const checkAuth = async () => {
    try {
      const userData = await getMe();
      setUser(userData);
    } catch (error) {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    checkAuth();
  }, []);

  const login = async (data: LoginInput) => {
    try {
      const res = await loginUser(data);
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
      setUser(null);
      toast({ title: "Logged out", description: "You have been successfully logged out." });
      setLocation("/login");
    } catch (error) {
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
