import { ReactNode } from "react";
import { CustomerLayout } from "@/components/layout/CustomerLayout";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/contexts/auth-context";
import { User, ShoppingBag, MapPin, Heart, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";

const accountLinks = [
  { href: "/account", label: "Profile", icon: User },
  { href: "/account/orders", label: "Orders", icon: ShoppingBag },
  { href: "/account/addresses", label: "Addresses", icon: MapPin },
  { href: "/account/wishlist", label: "Wishlist", icon: Heart },
];

export function AccountLayout({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const { user, logout } = useAuth();

  if (!user) {
    return (
      <CustomerLayout>
        <div className="py-20 text-center">Loading account...</div>
      </CustomerLayout>
    );
  }

  return (
    <CustomerLayout>
      <div className="bg-muted/30 py-8 border-b">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl font-serif font-bold text-foreground">My Account</h1>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 flex flex-col md:flex-row gap-8">
        <aside className="w-full md:w-64 shrink-0">
          <div className="bg-card border rounded-2xl p-4 shadow-sm flex flex-col gap-2">
            {accountLinks.map(link => {
              const isActive = location === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors",
                    isActive 
                      ? "bg-primary text-primary-foreground" 
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <link.icon className="h-5 w-5" />
                  {link.label}
                </Link>
              );
            })}
            
            <div className="h-px bg-border my-2 mx-4"></div>
            
            <button
              onClick={() => logout()}
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors"
            >
              <LogOut className="h-5 w-5" />
              Sign Out
            </button>
          </div>
        </aside>
        
        <main className="flex-1">
          {children}
        </main>
      </div>
    </CustomerLayout>
  );
}
