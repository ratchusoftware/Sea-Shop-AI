import { AdminLayout } from "@/components/layout/AdminLayout";
import { useListAdminOrders, useUpdateOrderStatus, getListAdminOrdersQueryKey } from "@workspace/api-client-react";
import { useState } from "react";
import { formatCurrency, formatDate } from "@/lib/format";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { OrderStatusUpdateStatus } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

export default function AdminOrders() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  
  const { data: orders, isLoading } = useListAdminOrders({ 
    page, 
    limit: 50,
    status: statusFilter || undefined
  });

  const updateStatus = useUpdateOrderStatus();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleStatusChange = async (orderId: number, newStatus: OrderStatusUpdateStatus) => {
    try {
      await updateStatus.mutateAsync({ id: orderId, data: { status: newStatus } });
      queryClient.invalidateQueries({ queryKey: getListAdminOrdersQueryKey() });
      toast({ title: "Status updated" });
    } catch (error) {
      toast({ title: "Failed to update status", variant: "destructive" });
    }
  };

  return (
    <AdminLayout>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-serif font-bold text-foreground">Orders</h1>
          <p className="text-muted-foreground mt-1">Manage and track fulfillment</p>
        </div>
      </div>

      <div className="bg-card border rounded-xl shadow-sm overflow-hidden flex flex-col">
        <div className="p-4 border-b flex justify-between items-center bg-muted/20">
          <Select value={statusFilter || "all"} onValueChange={(v) => setStatusFilter(v === "all" ? null : v)}>
            <SelectTrigger className="w-[200px] bg-white">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Orders</SelectItem>
              <SelectItem value="placed">Placed</SelectItem>
              <SelectItem value="confirmed">Confirmed</SelectItem>
              <SelectItem value="cleaning">Cleaning</SelectItem>
              <SelectItem value="packing">Packing</SelectItem>
              <SelectItem value="out_for_delivery">Out for Delivery</SelectItem>
              <SelectItem value="delivered">Delivered</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-muted text-xs uppercase font-medium">
              <tr>
                <th className="px-6 py-4">Order ID</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Customer</th>
                <th className="px-6 py-4">Amount</th>
                <th className="px-6 py-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center animate-pulse">Loading...</td>
                </tr>
              ) : orders?.items.map((order) => (
                <tr key={order.id} className="hover:bg-muted/30">
                  <td className="px-6 py-4 font-bold">#{order.id}</td>
                  <td className="px-6 py-4 text-muted-foreground">{formatDate(order.createdAt)}</td>
                  <td className="px-6 py-4">
                    <div className="font-medium">{order.address.fullName}</div>
                    <div className="text-xs text-muted-foreground">{order.address.city}</div>
                  </td>
                  <td className="px-6 py-4 font-medium text-primary">
                    {formatCurrency(order.total)}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Select 
                      value={order.status} 
                      onValueChange={(v: OrderStatusUpdateStatus) => handleStatusChange(order.id, v)}
                    >
                      <SelectTrigger className="w-[160px] h-8 text-xs font-bold uppercase tracking-wider ml-auto">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="placed">Placed</SelectItem>
                        <SelectItem value="confirmed">Confirmed</SelectItem>
                        <SelectItem value="cleaning">Cleaning</SelectItem>
                        <SelectItem value="packing">Packing</SelectItem>
                        <SelectItem value="out_for_delivery">Out for Delivery</SelectItem>
                        <SelectItem value="delivered">Delivered</SelectItem>
                        <SelectItem value="cancelled">Cancelled</SelectItem>
                      </SelectContent>
                    </Select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}
