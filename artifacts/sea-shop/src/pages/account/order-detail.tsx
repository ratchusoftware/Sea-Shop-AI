import { AccountLayout } from "./layout";
import { useGetOrder, getGetOrderQueryKey } from "@workspace/api-client-react";
import { useParams, Link } from "wouter";
import { formatCurrency, formatDate } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft } from "lucide-react";

export default function AccountOrderDetail() {
  const params = useParams();
  const id = Number(params.id);
  const { data: order, isLoading } = useGetOrder(id, { query: { enabled: !!id, queryKey: getGetOrderQueryKey(id) }});

  return (
    <AccountLayout>
      <div className="bg-card border rounded-2xl p-6 shadow-sm min-h-[400px]">
        <Link href="/account/orders" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-primary mb-6 transition-colors">
          <ArrowLeft className="h-4 w-4 mr-2" /> Back to Orders
        </Link>
        
        {isLoading ? (
          <div className="animate-pulse space-y-4">
             <div className="h-8 w-1/3 bg-muted rounded"></div>
             <div className="h-32 bg-muted rounded-xl"></div>
          </div>
        ) : !order ? (
          <div>Order not found</div>
        ) : (
          <div>
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
              <div>
                <h2 className="text-2xl font-serif font-bold mb-1">Order #{order.id}</h2>
                <p className="text-muted-foreground text-sm">Placed on {formatDate(order.createdAt)}</p>
              </div>
              <Badge className="px-3 py-1 uppercase text-sm">{order.status.replace(/_/g, ' ')}</Badge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
              <div className="p-4 bg-muted/30 rounded-xl border">
                <h3 className="font-bold mb-2">Delivery Address</h3>
                <p className="text-sm">{order.address.fullName}</p>
                <p className="text-sm text-muted-foreground">{order.address.line1}</p>
                {order.address.line2 && <p className="text-sm text-muted-foreground">{order.address.line2}</p>}
                <p className="text-sm text-muted-foreground">{order.address.city}, {order.address.state} {order.address.pincode}</p>
                <p className="text-sm font-medium mt-1">{order.address.phone}</p>
              </div>
              <div className="p-4 bg-muted/30 rounded-xl border">
                <h3 className="font-bold mb-2">Payment Info</h3>
                <p className="text-sm text-muted-foreground uppercase">{order.paymentMethod}</p>
                {order.deliverySlot && (
                  <p className="text-sm font-medium mt-2">Delivery Slot: {order.deliverySlot}</p>
                )}
              </div>
            </div>

            <h3 className="font-bold text-lg mb-4">Items Summary</h3>
            <div className="border rounded-xl overflow-hidden mb-8">
              <table className="w-full text-left text-sm">
                <thead className="bg-muted">
                  <tr>
                    <th className="p-4 font-medium">Item</th>
                    <th className="p-4 font-medium text-center">Qty</th>
                    <th className="p-4 font-medium text-right">Price</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {order.items.map(item => (
                    <tr key={item.id}>
                      <td className="p-4">
                        <p className="font-bold">{item.productName}</p>
                        <p className="text-xs text-muted-foreground">{item.cut} • {item.weight}</p>
                      </td>
                      <td className="p-4 text-center">{item.quantity}</td>
                      <td className="p-4 text-right font-medium">{formatCurrency(item.totalPrice)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex justify-end">
              <div className="w-full sm:w-64 space-y-2 text-sm">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal</span><span>{formatCurrency(order.subtotal)}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Delivery</span><span>{formatCurrency(order.deliveryCharge)}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Packing</span><span>{formatCurrency(order.packingCharge)}</span>
                </div>
                <div className="h-px bg-border my-2"></div>
                <div className="flex justify-between font-bold text-lg">
                  <span>Total</span><span className="text-primary">{formatCurrency(order.total)}</span>
                </div>
              </div>
            </div>
            
          </div>
        )}
      </div>
    </AccountLayout>
  );
}
