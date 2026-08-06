import { AccountLayout } from "./layout";
import { useListAddresses } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { MapPin, Plus } from "lucide-react";

export default function AccountAddresses() {
  const { data: addresses, isLoading } = useListAddresses();

  return (
    <AccountLayout>
      <div className="bg-card border rounded-2xl p-6 shadow-sm min-h-[400px]">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-serif font-bold">Saved Addresses</h2>
          <Button size="sm"><Plus className="h-4 w-4 mr-2" /> Add New</Button>
        </div>
        
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-pulse">
            {[1, 2].map(i => <div key={i} className="h-32 bg-muted rounded-xl"></div>)}
          </div>
        ) : !addresses || addresses.length === 0 ? (
          <div className="text-center py-12">
            <MapPin className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <p className="text-muted-foreground">You haven't saved any addresses yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {addresses.map(address => (
              <div key={address.id} className="border rounded-xl p-4 relative">
                {address.isDefault && (
                  <span className="absolute top-4 right-4 text-[10px] uppercase font-bold bg-primary/10 text-primary px-2 py-1 rounded">Default</span>
                )}
                <div className="flex items-center gap-2 mb-2">
                  <span className="font-bold">{address.fullName}</span>
                  <span className="text-xs bg-secondary text-secondary-foreground px-2 py-0.5 rounded">{address.label}</span>
                </div>
                <p className="text-sm text-muted-foreground">{address.line1}</p>
                {address.line2 && <p className="text-sm text-muted-foreground">{address.line2}</p>}
                <p className="text-sm text-muted-foreground">{address.city}, {address.state} {address.pincode}</p>
                <p className="text-sm font-medium mt-2">{address.phone}</p>
                
                <div className="flex gap-3 mt-4 pt-4 border-t">
                  <button className="text-sm font-medium text-primary hover:underline">Edit</button>
                  <button className="text-sm font-medium text-destructive hover:underline">Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AccountLayout>
  );
}
