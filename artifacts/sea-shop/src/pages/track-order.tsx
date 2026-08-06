import { CustomerLayout } from "@/components/layout/CustomerLayout";
import { useGetOrder, getGetOrderQueryKey } from "@workspace/api-client-react";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, CheckCircle2, Circle, Package, Truck, Home, CreditCard, Banknote, Smartphone } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDate } from "@/lib/format";

export default function TrackOrderPage() {
  const [searchParams] = useState(new URLSearchParams(window.location.search));
  const urlId = searchParams.get("id");
  
  const [orderIdStr, setOrderIdStr] = useState(urlId || "");
  const [searchId, setSearchId] = useState<number | null>(urlId ? Number(urlId) : null);

  const { data: order, isLoading, error } = useGetOrder(searchId!, {
    query: { enabled: !!searchId, retry: false, queryKey: searchId ? getGetOrderQueryKey(searchId) : ['order', searchId] }
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (orderIdStr) {
      setSearchId(Number(orderIdStr));
    }
  };

  const getIconForStatus = (status: string) => {
    switch (status.toLowerCase()) {
      case 'placed': return <CheckCircle2 className="h-6 w-6" />;
      case 'confirmed': return <CheckCircle2 className="h-6 w-6" />;
      case 'cleaning': return <Package className="h-6 w-6" />;
      case 'packing': return <Package className="h-6 w-6" />;
      case 'out_for_delivery': return <Truck className="h-6 w-6" />;
      case 'delivered': return <Home className="h-6 w-6" />;
      default: return <Circle className="h-6 w-6" />;
    }
  };

  return (
    <CustomerLayout>
      <div className="bg-primary text-primary-foreground py-16 text-center">
        <div className="container mx-auto px-4 max-w-2xl">
          <h1 className="text-4xl font-serif font-bold mb-4">Track Your Catch</h1>
          <p className="text-primary-foreground/80 mb-8">Enter your order ID below to see the live status of your delivery.</p>
          
          <form onSubmit={handleSearch} className="flex gap-2 max-w-md mx-auto">
            <Input 
              placeholder="e.g. 1042" 
              className="bg-white/10 border-white/20 text-white placeholder:text-white/50 h-12"
              value={orderIdStr}
              onChange={(e) => setOrderIdStr(e.target.value)}
            />
            <Button type="submit" variant="secondary" className="h-12 px-6">
              <Search className="h-5 w-5" />
            </Button>
          </form>
        </div>
      </div>

      <div className="container mx-auto px-4 py-16 max-w-3xl">
        {isLoading && <div className="text-center py-20 animate-pulse">Loading tracking details...</div>}
        
        {error && !isLoading && (
          <div className="text-center py-20 bg-destructive/10 rounded-2xl border border-destructive/20 text-destructive">
            <h3 className="font-bold text-xl mb-2">Order Not Found</h3>
            <p>We couldn't find an order with that ID. Please check and try again.</p>
          </div>
        )}

        {order && (
          <div className="bg-card border rounded-2xl shadow-sm p-6 sm:p-10">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-10 pb-6 border-b">
              <div>
                <h2 className="text-2xl font-serif font-bold mb-1">Order #{order.id}</h2>
                <p className="text-muted-foreground text-sm">Placed on {formatDate(order.createdAt)}</p>
              </div>
              <div className="mt-4 sm:mt-0 text-right">
                <span className="inline-block bg-accent/20 text-accent-foreground font-bold px-3 py-1 rounded uppercase tracking-wider text-xs">
                  {order.status.replace(/_/g, ' ')}
                </span>
                {order.deliverySlot && <p className="text-sm font-medium mt-2">Slot: {order.deliverySlot}</p>}
              </div>
            </div>

            <div className="relative pl-8 sm:pl-0">
              {/* Timeline line for mobile */}
              <div className="absolute left-[15px] top-0 bottom-0 w-0.5 bg-border sm:hidden"></div>

              <div className="sm:flex justify-between relative space-y-8 sm:space-y-0">
                {/* Horizontal line for desktop */}
                <div className="hidden sm:block absolute top-[15px] left-8 right-8 h-0.5 bg-border -z-10"></div>
                
                {order.trackingTimeline?.map((event, idx) => (
                  <div key={idx} className="relative flex sm:flex-col items-start sm:items-center sm:w-1/5 group">
                    <div className={cn(
                      "absolute sm:static left-[-32px] sm:left-auto h-8 w-8 rounded-full flex items-center justify-center border-4 border-card transition-colors z-10",
                      event.completed 
                        ? "bg-primary text-white border-primary" 
                        : "bg-muted text-muted-foreground"
                    )}>
                      {getIconForStatus(event.status)}
                    </div>
                    
                    <div className="ml-4 sm:ml-0 sm:mt-4 sm:text-center">
                      <h4 className={cn("font-bold text-sm", event.completed ? "text-foreground" : "text-muted-foreground")}>
                        {event.label}
                      </h4>
                      {event.timestamp && (
                        <p className="text-xs text-muted-foreground mt-1">{new Date(event.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-12 pt-8 border-t grid sm:grid-cols-2 gap-8">
              <div>
                <h3 className="font-bold mb-4">Delivery Address</h3>
                <p className="text-sm text-muted-foreground">{order.address?.fullName}</p>
                <p className="text-sm text-muted-foreground">{order.address?.line1}, {order.address?.city}</p>
                <p className="text-sm text-muted-foreground">{order.address?.phone}</p>
              </div>

              <div>
                <h3 className="font-bold mb-4">Payment</h3>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  {order.paymentMethod === "cod" && <><Banknote className="h-4 w-4" /> Cash on Delivery</>}
                  {order.paymentMethod === "upi" && <><Smartphone className="h-4 w-4" /> UPI</>}
                  {order.paymentMethod === "card" && <><CreditCard className="h-4 w-4" /> Card</>}
                  {order.paymentMethod === "wallet" && <><CreditCard className="h-4 w-4" /> Wallet</>}
                </div>
                {(order as any).razorpayPaymentId && (
                  <p className="text-xs text-muted-foreground mt-1 font-mono">
                    ID: {(order as any).razorpayPaymentId}
                  </p>
                )}
                <div className="mt-2">
                  {order.paymentMethod === "cod" ? (
                    <span className="inline-block text-xs bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400 px-2 py-0.5 rounded font-medium">Pay on Delivery</span>
                  ) : (order as any).razorpayPaymentId ? (
                    <span className="inline-block text-xs bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 px-2 py-0.5 rounded font-medium">✓ Paid</span>
                  ) : (
                    <span className="inline-block text-xs bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400 px-2 py-0.5 rounded font-medium">Payment Pending</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </CustomerLayout>
  );
}
