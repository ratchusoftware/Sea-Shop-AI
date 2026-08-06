import { AccountLayout } from "./layout";

export default function AccountWishlist() {
  return (
    <AccountLayout>
      <div className="bg-card border rounded-2xl p-6 shadow-sm min-h-[400px]">
        <h2 className="text-2xl font-serif font-bold mb-6">My Wishlist</h2>
        
        <div className="text-center py-12">
          <p className="text-muted-foreground mb-4">Your wishlist is currently empty.</p>
        </div>
      </div>
    </AccountLayout>
  );
}
