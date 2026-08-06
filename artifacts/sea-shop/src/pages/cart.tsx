import { CustomerLayout } from "@/components/layout/CustomerLayout";
import { useCart } from "@/contexts/cart-context";
import { formatCurrency } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Link, useLocation } from "wouter";
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import { Input } from "@/components/ui/input";

export default function CartPage() {
  const { cart, updateItem, removeItem, isLoading } = useCart();
  const [, setLocation] = useLocation();

  if (isLoading) {
    return <CustomerLayout><div className="container mx-auto px-4 py-20 text-center animate-pulse">Loading cart...</div></CustomerLayout>;
  }

  if (!cart || cart.items.length === 0) {
    return (
      <CustomerLayout>
        <div className="container mx-auto px-4 py-32 flex flex-col items-center justify-center text-center">
          <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mb-6">
            <ShoppingBag className="h-10 w-10 text-primary" />
          </div>
          <h1 className="text-3xl font-serif font-bold mb-4">Your net is empty</h1>
          <p className="text-muted-foreground mb-8 max-w-md">Looks like you haven't added any fresh catch to your cart yet. Let's fix that.</p>
          <Button size="lg" asChild className="h-14 px-8 text-lg font-bold">
            <Link href="/products">Explore Fresh Catch</Link>
          </Button>
        </div>
      </CustomerLayout>
    );
  }

  return (
    <CustomerLayout>
      <div className="bg-muted/30 py-8 border-b">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl font-serif font-bold text-foreground">Your Cart</h1>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="flex flex-col lg:flex-row gap-12">
          {/* Cart Items */}
          <div className="w-full lg:w-2/3 space-y-6">
            {cart.items.map(item => (
              <div key={item.id} className="flex flex-col sm:flex-row gap-6 p-6 bg-card border rounded-2xl shadow-sm">
                <div className="w-full sm:w-32 h-32 bg-muted rounded-xl border shrink-0 overflow-hidden relative">
                  {item.productImage ? (
                    <img src={item.productImage} alt={item.productName} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center font-serif text-muted-foreground">Sea-Shop</div>
                  )}
                </div>
                
                <div className="flex-1 flex flex-col justify-between">
                  <div className="flex justify-between items-start gap-4">
                    <div>
                      <h3 className="font-bold text-lg mb-1">{item.productName}</h3>
                      <p className="text-sm text-muted-foreground mb-2">
                        {item.cut} • {item.weight}
                      </p>
                      {item.addons && item.addons.length > 0 && (
                        <div className="flex flex-wrap gap-1 mb-3">
                          {item.addons.map(addon => (
                            <span key={addon} className="text-[10px] uppercase font-bold bg-secondary text-secondary-foreground px-2 py-0.5 rounded">
                              {addon}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-lg text-primary block">{formatCurrency(item.unitPrice)}</span>
                      <span className="text-sm text-muted-foreground">each</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between mt-4">
                    <div className="flex items-center border rounded-lg bg-background h-10">
                      <button 
                        className="w-10 h-full flex items-center justify-center text-muted-foreground hover:text-foreground"
                        onClick={() => updateItem(item.id, Math.max(1, item.quantity - 1))}
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <div className="w-10 flex items-center justify-center font-bold text-sm border-x">
                        {item.quantity}
                      </div>
                      <button 
                        className="w-10 h-full flex items-center justify-center text-muted-foreground hover:text-foreground"
                        onClick={() => updateItem(item.id, item.quantity + 1)}
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                    
                    <div className="flex items-center gap-6">
                      <span className="font-bold text-lg">{formatCurrency(item.totalPrice)}</span>
                      <button 
                        onClick={() => removeItem(item.id)}
                        className="text-muted-foreground hover:text-destructive transition-colors p-2"
                        title="Remove item"
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="w-full lg:w-1/3">
            <div className="bg-card border rounded-2xl p-6 shadow-sm sticky top-24">
              <h2 className="text-xl font-serif font-bold mb-6">Order Summary</h2>
              
              <div className="space-y-4 mb-6 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal ({cart.itemCount} items)</span>
                  <span className="font-medium">{formatCurrency(cart.subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Delivery Charge</span>
                  <span className="font-medium">{cart.deliveryCharge > 0 ? formatCurrency(cart.deliveryCharge) : 'Free'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Ice Packing</span>
                  <span className="font-medium">{formatCurrency(cart.packingCharge)}</span>
                </div>
                {cart.gst !== undefined && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">GST (5%)</span>
                    <span className="font-medium">{formatCurrency(cart.gst)}</span>
                  </div>
                )}
                {cart.discount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Discount</span>
                    <span className="font-bold">-{formatCurrency(cart.discount)}</span>
                  </div>
                )}
              </div>
              
              <div className="h-px bg-border my-6"></div>
              
              <div className="flex justify-between items-end mb-8">
                <span className="text-lg font-bold">Total</span>
                <span className="text-3xl font-bold text-primary">{formatCurrency(cart.total)}</span>
              </div>

              <div className="mb-6 flex gap-2">
                <Input placeholder="Coupon code" className="bg-background" />
                <Button variant="outline">Apply</Button>
              </div>

              <Button 
                size="lg" 
                className="w-full h-14 text-lg font-bold shadow-lg"
                onClick={() => setLocation('/checkout')}
              >
                Proceed to Checkout <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              
              <p className="text-xs text-center text-muted-foreground mt-4">
                Taxes and shipping calculated securely at checkout.
              </p>
            </div>
          </div>
        </div>
      </div>
    </CustomerLayout>
  );
}
