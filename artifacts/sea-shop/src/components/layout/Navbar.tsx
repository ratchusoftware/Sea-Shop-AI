import { Link, useLocation } from "wouter";
import { Search, ShoppingBag, User, Menu, Fish, Anchor } from "lucide-react";
import { useAuth } from "@/contexts/auth-context";
import { useCart } from "@/contexts/cart-context";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function Navbar() {
  const { user, logout } = useAuth();
  const { cart } = useCart();
  const [location, setLocation] = useLocation();

  const handleLogout = async () => {
    await logout();
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link href="/" className="flex items-center gap-2">
            <Fish className="h-6 w-6 text-primary" />
            <span className="font-serif text-xl font-bold text-primary tracking-tight">Sea-Shop</span>
          </Link>
          <nav className="hidden md:flex items-center gap-6 ml-6">
            <Link href="/products" className="text-sm font-medium text-foreground hover:text-primary transition-colors">Fresh Catch</Link>
            <Link href="/products?category=fillet" className="text-sm font-medium text-foreground hover:text-primary transition-colors">Fillets</Link>
            <Link href="/about" className="text-sm font-medium text-foreground hover:text-primary transition-colors">Our Story</Link>
            <Link href="/track-order" className="text-sm font-medium text-foreground hover:text-primary transition-colors">Track Order</Link>
          </nav>
        </div>

        <div className="flex items-center gap-2">
          {/* <Button variant="ghost" size="icon" className="hidden md:flex">
            <Search className="h-5 w-5" />
          </Button> */}

          <Button variant="ghost" size="icon" className="relative" onClick={() => setLocation("/cart")}>
            <ShoppingBag className="h-5 w-5 text-foreground" />
            {cart && cart.itemCount > 0 && (
              <span className="absolute top-1 right-1 h-4 w-4 rounded-full bg-accent text-[10px] font-bold text-accent-foreground flex items-center justify-center">
                {cart.itemCount}
              </span>
            )}
          </Button>

          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-full">
                  <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="font-serif">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{user.name}</p>
                    <p className="text-xs leading-none text-muted-foreground">{user.email}</p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {user.role === 'admin' && (
                  <DropdownMenuItem onClick={() => setLocation("/admin")}>
                    Admin Dashboard
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem onClick={() => setLocation("/account")}>
                  My Account
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setLocation("/account/orders")}>
                  Orders
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setLocation("/account/wishlist")}>
                  Wishlist
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="text-destructive">
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="hidden md:flex items-center gap-2">
              <Button variant="ghost" onClick={() => setLocation("/login")}>Log in</Button>
              <Button onClick={() => setLocation("/register")}>Sign up</Button>
            </div>
          )}

          <Button variant="ghost" size="icon" className="md:hidden">
            <Menu className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </header>
  );
}
