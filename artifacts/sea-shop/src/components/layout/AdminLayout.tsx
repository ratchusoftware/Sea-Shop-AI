import { ReactNode } from "react";
import { AdminSidebar } from "./AdminSidebar";
import { useAuth } from "@/contexts/auth-context";
import { Redirect } from "wouter";

export function AdminLayout({ children }: { children: ReactNode }) {
  const { user, isLoading } = useAuth();

  if (isLoading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  if (!user || user.role !== "admin") {
    return <Redirect to="/login" />;
  }

  return (
    <div className="min-h-[100dvh] flex bg-background">
      <AdminSidebar />
      <main className="flex-1 overflow-y-auto h-[100dvh] bg-muted/30">
        <div className="p-8 max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
