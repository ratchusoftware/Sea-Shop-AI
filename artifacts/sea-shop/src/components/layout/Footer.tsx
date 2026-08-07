import { Link } from "wouter";
import { Fish } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-primary text-primary-foreground mt-auto">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <Fish className="h-8 w-8 text-accent" />
              <span className="font-serif text-2xl font-bold tracking-tight text-white">Sea-Shop</span>
            </Link>
            <p className="text-primary-foreground/80 text-sm leading-relaxed mb-6">
              Premium, restaurant-quality fresh fish delivered directly from the coast to your kitchen.
            </p>
          </div>
          
          <div>
            <h4 className="font-serif font-bold text-lg mb-4 text-white">Shop</h4>
            <ul className="space-y-2 text-sm text-primary-foreground/80">
              <li><Link href="/products" className="hover:text-accent transition-colors">Fresh Catch</Link></li>
              <li><Link href="/products?category=fillet" className="hover:text-accent transition-colors">Premium Fillets</Link></li>
              <li><Link href="/products?category=shellfish" className="hover:text-accent transition-colors">Shellfish</Link></li>
              <li><Link href="/products?bestSeller=true" className="hover:text-accent transition-colors">Best Sellers</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-serif font-bold text-lg mb-4 text-white">Support</h4>
            <ul className="space-y-2 text-sm text-primary-foreground/80">
              <li><Link href="/track-order" className="hover:text-accent transition-colors">Track Order</Link></li>
              <li><Link href="/about" className="hover:text-accent transition-colors">Our Story</Link></li>
              <li><Link href="/contact" className="hover:text-accent transition-colors">Contact Us</Link></li>
              <li><Link href="/faq" className="hover:text-accent transition-colors">FAQ</Link></li>
              <li><Link href="/shipping" className="hover:text-accent transition-colors">Shipping Policy</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-serif font-bold text-lg mb-4 text-white">Contact</h4>
            <ul className="space-y-2 text-sm text-primary-foreground/80">
              <li>hello@seashop.com</li>
              <li>1-800-FRESH-CATCH</li>
              <li>123 Coastal Highway<br/>Pier 4, Bay City, CA 90210</li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-primary-foreground/20 mt-12 pt-8 flex flex-col md:flex-row items-center justify-between text-xs text-primary-foreground/60">
          <p>&copy; {new Date().getFullYear()} Sea-Shop. All rights reserved.</p>
          <div className="flex gap-4 mt-4 md:mt-0">
            <Link href="/privacy" className="hover:text-white">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-white">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
