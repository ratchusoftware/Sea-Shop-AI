import { AccountLayout } from "./layout";
import { useListOrders } from "@workspace/api-client-react";
import { Link } from "wouter";
import { formatCurrency, formatDate } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChevronRight } from "lucide-react";

export default function AccountOrders() {
  const { data: orders, isLoading } = useListOrders();

  return (
    <AccountLayout>
      <div className="bg-card border rounded-2xl p-6 shadow-sm min-h-[400px]">
        <h2 className="text-2xl font-serif font-bold mb-6">Order History</h2>
        
        {isLoading ? (
          <div className="animate-pulse space-y-4">
            {[1, 2, 3].map(i => <div key={i} className="h-24 bg-muted rounded-xl"></div>)}
          </div>
        ) : !orders || orders.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground mb-4">You haven't placed any orders yet.</p>
            <Button asChild><Link href="/products">Start Shopping</Link></Button>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map(order => (
              <Link key={order.id} href={`/account/orders/${order.id}`} className="block group">
                <div className="border rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 group-hover:border-primary/50 transition-colors">
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <span className="font-bold text-lg">Order #{order.id}</span>
                      <Badge variant="secondary" className="uppercase">{order.status.replace(/_/g, ' ')}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{formatDate(order.createdAt)} • {order.items.length} items</p>
                  </div>
                  <div className="flex items-center justify-between md:justify-end w-full md:w-auto gap-6">
                    <span className="font-bold text-lg">{formatCurrency(order.total)}</span>
                    <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </AccountLayout>
  );
}
