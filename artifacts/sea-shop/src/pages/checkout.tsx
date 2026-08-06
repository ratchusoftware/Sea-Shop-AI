import { CustomerLayout } from "@/components/layout/CustomerLayout";
import { useAuth } from "@/contexts/auth-context";
import { useCart } from "@/contexts/cart-context";
import { useListAddresses, useCreateOrder, getListAddressesQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useState } from "react";
import { formatCurrency } from "@/lib/format";
import { useLocation, Redirect } from "wouter";
import { MapPin, CreditCard, Banknote, ShieldCheck } from "lucide-react";
import { OrderInputPaymentMethod } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";

export default function CheckoutPage() {
  const { user, isLoading: authLoading } = useAuth();
  const { cart, isLoading: cartLoading, clear } = useCart();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const { data: addresses } = useListAddresses({ query: { enabled: !!user, queryKey: getListAddressesQueryKey() } });
  const createOrder = useCreateOrder();

  const [selectedAddressId, setSelectedAddressId] = useState<number | undefined>(undefined);
  const [paymentMethod, setPaymentMethod] = useState<OrderInputPaymentMethod>("upi");
  const [deliverySlot, setDeliverySlot] = useState("Morning (8AM - 11AM)");

  // Set default address if loaded
  if (addresses && addresses.length > 0 && selectedAddressId === undefined) {
    const def = addresses.find(a => a.isDefault);
    setSelectedAddressId(def ? def.id : addresses[0].id);
  }

  if (authLoading || cartLoading) return <CustomerLayout><div className="p-20 text-center">Loading checkout...</div></CustomerLayout>;

  if (!user) {
    return <Redirect to={`/login?redirect=/checkout`} />;
  }

  if (!cart || cart.items.length === 0) {
    return <Redirect to="/cart" />;
  }

  const handlePlaceOrder = async () => {
    if (!selectedAddressId) {
      toast({ title: "Address required", description: "Please select a delivery address", variant: "destructive" });
      return;
    }

    try {
      const order = await createOrder.mutateAsync({
        data: {
          addressId: selectedAddressId,
          paymentMethod,
          deliverySlot,
        }
      });
      
      await clear(); // clear cart context
      toast({ title: "Order Placed Successfully!", description: `Order #${order.id} is confirmed.` });
      setLocation(`/track-order?id=${order.id}`);
    } catch (error: any) {
      toast({ title: "Failed to place order", description: error?.message || "Something went wrong.", variant: "destructive" });
    }
  };

  return (
    <CustomerLayout>
      <div className="bg-muted/30 py-8 border-b">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl font-serif font-bold text-foreground">Secure Checkout</h1>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="flex flex-col lg:flex-row gap-12">
          
          {/* Left Column: Form */}
          <div className="w-full lg:w-2/3 space-y-10">
            
            {/* Address */}
            <section>
              <h2 className="text-2xl font-serif font-bold mb-6 flex items-center gap-2">
                <MapPin className="h-6 w-6 text-primary" /> Delivery Address
              </h2>
              
              {addresses && addresses.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {addresses.map(address => (
                    <div 
                      key={address.id}
                      onClick={() => setSelectedAddressId(address.id)}
                      className={`p-4 border rounded-xl cursor-pointer transition-all ${
                        selectedAddressId === address.id 
                          ? 'border-primary ring-1 ring-primary bg-primary/5' 
                          : 'bg-card hover:border-primary/50'
                      }`}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <span className="font-bold">{address.fullName}</span>
                        <span className="text-xs bg-secondary px-2 py-1 rounded text-secondary-foreground font-medium">{address.label}</span>
                      </div>
                      <p className="text-sm text-muted-foreground">{address.line1}</p>
                      {address.line2 && <p className="text-sm text-muted-foreground">{address.line2}</p>}
                      <p className="text-sm text-muted-foreground">{address.city}, {address.state} {address.pincode}</p>
                      <p className="text-sm font-medium mt-2">{address.phone}</p>
                    </div>
                  ))}
                  <div className="p-4 border border-dashed rounded-xl flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary cursor-pointer bg-card/50 transition-colors">
                    + Add New Address
                  </div>
                </div>
              ) : (
                <div className="p-6 border rounded-xl bg-card">
                  <p className="mb-4 text-muted-foreground">You don't have any saved addresses.</p>
                  <Button variant="outline">Add New Address</Button>
                </div>
              )}
            </section>

            {/* Delivery Slot */}
            <section>
              <h2 className="text-2xl font-serif font-bold mb-6 flex items-center gap-2">
                <ShieldCheck className="h-6 w-6 text-primary" /> Delivery Slot
              </h2>
              <RadioGroup value={deliverySlot} onValueChange={setDeliverySlot} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {["Morning (8AM - 11AM)", "Afternoon (12PM - 3PM)", "Evening (4PM - 7PM)"].map((slot) => (
                  <div key={slot}>
                    <RadioGroupItem value={slot} id={slot} className="peer sr-only" />
                    <Label
                      htmlFor={slot}
                      className="flex flex-col items-center justify-between rounded-xl border-2 border-muted bg-card p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5 [&:has([data-state=checked])]:border-primary cursor-pointer text-center"
                    >
                      <span className="font-medium">{slot}</span>
                      <span className="text-xs text-muted-foreground mt-1">Today</span>
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            </section>

            {/* Payment Method */}
            <section>
              <h2 className="text-2xl font-serif font-bold mb-6 flex items-center gap-2">
                <CreditCard className="h-6 w-6 text-primary" /> Payment Method
              </h2>
              <RadioGroup value={paymentMethod} onValueChange={(val: any) => setPaymentMethod(val)} className="space-y-4">
                <div className="flex items-center space-x-3 p-4 border rounded-xl bg-card">
                  <RadioGroupItem value="upi" id="upi" />
                  <Label htmlFor="upi" className="flex-1 font-medium cursor-pointer">UPI (GPay, PhonePe, Paytm)</Label>
                </div>
                <div className="flex items-center space-x-3 p-4 border rounded-xl bg-card">
                  <RadioGroupItem value="card" id="card" />
                  <Label htmlFor="card" className="flex-1 font-medium cursor-pointer">Credit / Debit Card</Label>
                </div>
                <div className="flex items-center space-x-3 p-4 border rounded-xl bg-card">
                  <RadioGroupItem value="cod" id="cod" />
                  <Label htmlFor="cod" className="flex-1 flex items-center justify-between font-medium cursor-pointer">
                    Cash on Delivery
                    <Banknote className="h-5 w-5 text-muted-foreground" />
                  </Label>
                </div>
              </RadioGroup>
            </section>

          </div>

          {/* Right Column: Order Summary */}
          <div className="w-full lg:w-1/3">
            <div className="bg-card border rounded-2xl p-6 shadow-sm sticky top-24">
              <h2 className="text-xl font-serif font-bold mb-6">Order Summary</h2>
              
              <div className="space-y-4 mb-6">
                {cart.items.map(item => (
                  <div key={item.id} className="flex justify-between items-start text-sm">
                    <div className="flex-1 pr-4">
                      <p className="font-medium line-clamp-1">{item.quantity}x {item.productName}</p>
                      <p className="text-xs text-muted-foreground">{item.cut} • {item.weight}</p>
                    </div>
                    <span className="font-medium text-right">{formatCurrency(item.totalPrice)}</span>
                  </div>
                ))}
              </div>

              <div className="h-px bg-border my-6"></div>
              
              <div className="space-y-3 mb-6 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-medium">{formatCurrency(cart.subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Delivery</span>
                  <span className="font-medium">{cart.deliveryCharge > 0 ? formatCurrency(cart.deliveryCharge) : 'Free'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Packing</span>
                  <span className="font-medium">{formatCurrency(cart.packingCharge)}</span>
                </div>
                {cart.gst !== undefined && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">GST</span>
                    <span className="font-medium">{formatCurrency(cart.gst)}</span>
                  </div>
                )}
              </div>
              
              <div className="h-px bg-border my-6"></div>
              
              <div className="flex justify-between items-end mb-8">
                <span className="text-lg font-bold">Total</span>
                <span className="text-3xl font-bold text-primary">{formatCurrency(cart.total)}</span>
              </div>

              <Button 
                size="lg" 
                className="w-full h-14 text-lg font-bold shadow-lg"
                onClick={handlePlaceOrder}
                disabled={createOrder.isPending}
              >
                {createOrder.isPending ? "Processing..." : `Pay ${formatCurrency(cart.total)}`}
              </Button>
              
              <p className="text-xs text-center text-muted-foreground mt-4 flex items-center justify-center gap-1">
                <ShieldCheck className="h-4 w-4" /> Secure checkout encrypted via SSL
              </p>
            </div>
          </div>

        </div>
      </div>
    </CustomerLayout>
  );
}
