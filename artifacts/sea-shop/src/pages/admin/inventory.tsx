import { AdminLayout } from "@/components/layout/AdminLayout";
import { useGetInventoryStatus } from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";

export default function AdminInventory() {
  const { data: inventory, isLoading } = useGetInventoryStatus();

  return (
    <AdminLayout>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-serif font-bold text-foreground">Inventory Status</h1>
          <p className="text-muted-foreground mt-1">Real-time stock levels</p>
        </div>
      </div>

      <div className="bg-card border rounded-xl shadow-sm overflow-hidden flex flex-col">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-muted text-xs uppercase font-medium">
              <tr>
                <th className="px-6 py-4">Product</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4 text-right">Stock Quantity</th>
                <th className="px-6 py-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {isLoading ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center animate-pulse">Loading...</td>
                </tr>
              ) : inventory?.map((item) => (
                <tr key={item.productId} className="hover:bg-muted/30">
                  <td className="px-6 py-4 font-bold">{item.productName}</td>
                  <td className="px-6 py-4 text-muted-foreground">{item.categoryName}</td>
                  <td className="px-6 py-4 text-right font-mono font-bold">{item.stockQuantity}</td>
                  <td className="px-6 py-4 text-right">
                    {item.stockStatus === 'in_stock' ? (
                      <Badge variant="outline" className="text-green-600 bg-green-50 border-green-200">In Stock</Badge>
                    ) : item.stockStatus === 'low_stock' ? (
                      <Badge variant="outline" className="text-amber-600 bg-amber-50 border-amber-200">Low Stock</Badge>
                    ) : (
                      <Badge variant="destructive">Out of Stock</Badge>
                    )}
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
