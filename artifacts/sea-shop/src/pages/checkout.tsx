import { CustomerLayout } from "@/components/layout/CustomerLayout";
import { useAuth } from "@/contexts/auth-context";
import { useCart } from "@/contexts/cart-context";
import { useListAddresses, useCreateOrder, getListAddressesQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useState, useEffect, useRef } from "react";
import { formatCurrency } from "@/lib/format";
import { useLocation, Redirect } from "wouter";
import { MapPin, CreditCard, Banknote, ShieldCheck, Smartphone, AlertCircle } from "lucide-react";
import { OrderInputPaymentMethod } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";

// ── Razorpay type stub ──────────────────────────────────────────────────────
declare global {
  interface Window {
    Razorpay: new (options: Record<string, unknown>) => { open(): void };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (document.getElementById("razorpay-checkout-js")) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.id = "razorpay-checkout-js";
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") || "";

async function apiPost(path: string, body: unknown) {
  const res = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(body),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error ?? "Request failed");
  return json;
}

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
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const rzpRef = useRef<{ open(): void } | null>(null);

  // Preload Razorpay script in background
  useEffect(() => {
    loadRazorpayScript();
  }, []);

  // Set default address
  if (addresses && addresses.length > 0 && selectedAddressId === undefined) {
    const def = addresses.find((a) => a.isDefault);
    setSelectedAddressId(def ? def.id : addresses[0].id);
  }

  if (authLoading || cartLoading)
    return <CustomerLayout><div className="p-20 text-center">Loading checkout...</div></CustomerLayout>;

  if (!user) return <Redirect to="/login?redirect=/checkout" />;
  if (!cart || cart.items.length === 0) return <Redirect to="/cart" />;

  // ── COD handler (unchanged flow) ───────────────────────────────────────────
  const handleCOD = async () => {
    if (!selectedAddressId) {
      toast({ title: "Address required", description: "Please select a delivery address", variant: "destructive" });
      return;
    }
    setIsProcessing(true);
    setPaymentError(null);
    try {
      const order = await createOrder.mutateAsync({
        data: { addressId: selectedAddressId, paymentMethod: "cod", deliverySlot },
      });
      await clear();
      toast({ title: "Order Placed!", description: `Order #${order.id} confirmed.` });
      setLocation(`/track-order?id=${order.id}`);
    } catch (err: any) {
      toast({ title: "Failed to place order", description: err?.message ?? "Something went wrong.", variant: "destructive" });
    } finally {
      setIsProcessing(false);
    }
  };

  // ── Online payment handler (Razorpay) ──────────────────────────────────────
  const handleOnlinePayment = async () => {
    if (!selectedAddressId) {
      toast({ title: "Address required", description: "Please select a delivery address", variant: "destructive" });
      return;
    }
    setIsProcessing(true);
    setPaymentError(null);

    try {
      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        throw new Error("Could not load payment gateway. Check your internet connection.");
      }

      // 1. Create Razorpay order on server
      let session: { orderId: number; razorpayOrderId: string; amount: number; currency: string; keyId: string };
      try {
        session = await apiPost("/api/payments/create-order", {
          addressId: selectedAddressId,
          paymentMethod,
          deliverySlot,
        });
      } catch (err: any) {
        throw new Error(err?.message ?? "Could not create payment session.");
      }

      // 2. Open Razorpay modal
      await new Promise<void>((resolve, reject) => {
        const options: Record<string, unknown> = {
          key: session.keyId,
          amount: session.amount,
          currency: session.currency,
          name: "Sea Shop",
          description: "Seafood Order",
          order_id: session.razorpayOrderId,
          theme: { color: "#0ea5e9" },
          handler: async (response: { razorpay_payment_id: string; razorpay_order_id: string; razorpay_signature: string }) => {
            // 3. Verify payment server-side
            try {
              const verified = await apiPost("/api/payments/verify", {
                orderId: session.orderId,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              });
              await clear();
              toast({ title: "Payment Successful!", description: `Order #${verified.id} is confirmed.` });
              setLocation(`/track-order?id=${verified.id}`);
              resolve();
            } catch (verifyErr: any) {
              reject(new Error(verifyErr?.message ?? "Payment verification failed. Contact support with Order #" + session.orderId));
            }
          },
          modal: {
            ondismiss: () => {
              reject(new Error("Payment cancelled. Your order is saved — retry payment from your orders page."));
            },
          },
        };

        // Prefill user info if available
        if (user) {
          options.prefill = { name: user.name, email: user.email, contact: user.phone ?? "" };
        }

        const rzp = new window.Razorpay(options);
        rzpRef.current = rzp;
        rzp.open();
      });
    } catch (err: any) {
      const msg: string = err?.message ?? "Payment failed. Please try again.";
      setPaymentError(msg);
      toast({ title: "Payment Failed", description: msg, variant: "destructive" });
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePlaceOrder = () => {
    if (paymentMethod === "cod") {
      handleCOD();
    } else {
      handleOnlinePayment();
    }
  };

  const buttonLabel = () => {
    if (isProcessing) return "Processing...";
    if (paymentMethod === "cod") return `Place Order · ${formatCurrency(cart.total)}`;
    return `Pay ${formatCurrency(cart.total)}`;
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

          {/* Left Column */}
          <div className="w-full lg:w-2/3 space-y-10">

            {/* Address */}
            <section>
              <h2 className="text-2xl font-serif font-bold mb-6 flex items-center gap-2">
                <MapPin className="h-6 w-6 text-primary" /> Delivery Address
              </h2>
              {addresses && addresses.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {addresses.map((address) => (
                    <div
                      key={address.id}
                      onClick={() => setSelectedAddressId(address.id)}
                      className={`p-4 border rounded-xl cursor-pointer transition-all ${
                        selectedAddressId === address.id
                          ? "border-primary ring-1 ring-primary bg-primary/5"
                          : "bg-card hover:border-primary/50"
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
              <RadioGroup
                value={paymentMethod}
                onValueChange={(val: any) => { setPaymentMethod(val); setPaymentError(null); }}
                className="space-y-4"
              >
                <div className={`flex items-center space-x-3 p-4 border rounded-xl bg-card transition-colors ${paymentMethod === "upi" ? "border-primary ring-1 ring-primary bg-primary/5" : ""}`}>
                  <RadioGroupItem value="upi" id="upi" />
                  <Smartphone className="h-5 w-5 text-muted-foreground" />
                  <Label htmlFor="upi" className="flex-1 font-medium cursor-pointer">
                    UPI — GPay, PhonePe, Paytm
                    <span className="block text-xs text-muted-foreground mt-0.5">Instant payment via UPI</span>
                  </Label>
                  <span className="text-xs bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 px-2 py-0.5 rounded font-medium">Recommended</span>
                </div>

                <div className={`flex items-center space-x-3 p-4 border rounded-xl bg-card transition-colors ${paymentMethod === "card" ? "border-primary ring-1 ring-primary bg-primary/5" : ""}`}>
                  <RadioGroupItem value="card" id="card" />
                  <CreditCard className="h-5 w-5 text-muted-foreground" />
                  <Label htmlFor="card" className="flex-1 font-medium cursor-pointer">
                    Credit / Debit Card
                    <span className="block text-xs text-muted-foreground mt-0.5">Visa, Mastercard, RuPay</span>
                  </Label>
                </div>

                <div className={`flex items-center space-x-3 p-4 border rounded-xl bg-card transition-colors ${paymentMethod === "cod" ? "border-primary ring-1 ring-primary bg-primary/5" : ""}`}>
                  <RadioGroupItem value="cod" id="cod" />
                  <Banknote className="h-5 w-5 text-muted-foreground" />
                  <Label htmlFor="cod" className="flex-1 font-medium cursor-pointer">
                    Cash on Delivery
                    <span className="block text-xs text-muted-foreground mt-0.5">Pay when your order arrives</span>
                  </Label>
                </div>
              </RadioGroup>

              {/* Payment error banner */}
              {paymentError && (
                <div className="mt-4 flex items-start gap-3 p-4 border border-destructive/50 rounded-xl bg-destructive/5 text-destructive text-sm">
                  <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
                  <span>{paymentError}</span>
                </div>
              )}
            </section>
          </div>

          {/* Right Column: Order Summary */}
          <div className="w-full lg:w-1/3">
            <div className="bg-card border rounded-2xl p-6 shadow-sm sticky top-24">
              <h2 className="text-xl font-serif font-bold mb-6">Order Summary</h2>

              <div className="space-y-4 mb-6">
                {cart.items.map((item) => (
                  <div key={item.id} className="flex justify-between items-start text-sm">
                    <div className="flex-1 pr-4">
                      <p className="font-medium line-clamp-1">{item.quantity}x {item.productName}</p>
                      <p className="text-xs text-muted-foreground">{item.cut} • {item.weight}</p>
                    </div>
                    <span className="font-medium text-right">{formatCurrency(item.totalPrice)}</span>
                  </div>
                ))}
              </div>

              <div className="h-px bg-border my-6" />

              <div className="space-y-3 mb-6 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-medium">{formatCurrency(cart.subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Delivery</span>
                  <span className="font-medium">{cart.deliveryCharge > 0 ? formatCurrency(cart.deliveryCharge) : "Free"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Packing</span>
                  <span className="font-medium">{formatCurrency(cart.packingCharge)}</span>
                </div>
                {cart.gst !== undefined && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">GST (5%)</span>
                    <span className="font-medium">{formatCurrency(cart.gst)}</span>
                  </div>
                )}
              </div>

              <div className="h-px bg-border my-6" />

              <div className="flex justify-between items-end mb-8">
                <span className="text-lg font-bold">Total</span>
                <span className="text-3xl font-bold text-primary">{formatCurrency(cart.total)}</span>
              </div>

              <Button
                size="lg"
                className="w-full h-14 text-lg font-bold shadow-lg"
                onClick={handlePlaceOrder}
                disabled={isProcessing}
              >
                {buttonLabel()}
              </Button>

              {paymentMethod !== "cod" && (
                <p className="text-xs text-center text-muted-foreground mt-3">
                  Secured by Razorpay · PCI DSS compliant
                </p>
              )}

              <p className="text-xs text-center text-muted-foreground mt-2 flex items-center justify-center gap-1">
                <ShieldCheck className="h-4 w-4" /> Secure checkout encrypted via SSL
              </p>
            </div>
          </div>

        </div>
      </div>
    </CustomerLayout>
  );
}
