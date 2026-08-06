import { AccountLayout } from "./layout";
import { useAuth } from "@/contexts/auth-context";
import { Button } from "@/components/ui/button";

export default function AccountDashboard() {
  const { user } = useAuth();

  return (
    <AccountLayout>
      <div className="bg-card border rounded-2xl p-6 shadow-sm">
        <h2 className="text-2xl font-serif font-bold mb-6">Profile Information</h2>
        
        <div className="space-y-6 max-w-md">
          <div>
            <label className="text-sm font-medium text-muted-foreground">Full Name</label>
            <p className="text-lg font-medium">{user?.name}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-muted-foreground">Email Address</label>
            <p className="text-lg font-medium">{user?.email}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-muted-foreground">Phone Number</label>
            <p className="text-lg font-medium">{user?.phone || 'Not provided'}</p>
          </div>
          
          <Button variant="outline">Edit Profile</Button>
        </div>
      </div>
    </AccountLayout>
  );
}
