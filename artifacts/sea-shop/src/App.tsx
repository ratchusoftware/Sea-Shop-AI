import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import { Route, Switch, Router as WouterRouter } from 'wouter';
import { AuthProvider } from '@/contexts/auth-context';
import { CartProvider } from '@/contexts/cart-context';

// Pages
import HomePage from '@/pages/home';
import ProductsPage from '@/pages/products/index';
import ProductDetailPage from '@/pages/products/detail';
import CartPage from '@/pages/cart';
import CheckoutPage from '@/pages/checkout';
import LoginPage from '@/pages/auth/login';
import RegisterPage from '@/pages/auth/register';
import AboutPage from '@/pages/about';

// Admin Pages
import AdminDashboard from '@/pages/admin/dashboard';
import AdminProducts from '@/pages/admin/products';
import AdminCategories from '@/pages/admin/categories';
import AdminOrders from '@/pages/admin/orders';
import AdminCustomers from '@/pages/admin/customers';
import AdminInventory from '@/pages/admin/inventory';

// Account Pages
import AccountDashboard from '@/pages/account/dashboard';
import AccountOrders from '@/pages/account/orders';
import AccountOrderDetail from '@/pages/account/order-detail';
import AccountAddresses from '@/pages/account/addresses';
import AccountWishlist from '@/pages/account/wishlist';

import TrackOrderPage from '@/pages/track-order';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function Router() {
  return (
    <Switch>
      <Route path="/" component={HomePage} />
      <Route path="/products" component={ProductsPage} />
      <Route path="/products/:id" component={ProductDetailPage} />
      <Route path="/cart" component={CartPage} />
      <Route path="/checkout" component={CheckoutPage} />
      <Route path="/track-order" component={TrackOrderPage} />
      <Route path="/about" component={AboutPage} />
      <Route path="/login" component={LoginPage} />
      <Route path="/register" component={RegisterPage} />

      <Route path="/account" component={AccountDashboard} />
      <Route path="/account/orders" component={AccountOrders} />
      <Route path="/account/orders/:id" component={AccountOrderDetail} />
      <Route path="/account/addresses" component={AccountAddresses} />
      <Route path="/account/wishlist" component={AccountWishlist} />

      <Route path="/admin" component={AdminDashboard} />
      <Route path="/admin/products" component={AdminProducts} />
      <Route path="/admin/categories" component={AdminCategories} />
      <Route path="/admin/orders" component={AdminOrders} />
      <Route path="/admin/customers" component={AdminCustomers} />
      <Route path="/admin/inventory" component={AdminInventory} />

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
        <TooltipProvider>
          <AuthProvider>
            <CartProvider>
              <Router />
              <Toaster />
            </CartProvider>
          </AuthProvider>
        </TooltipProvider>
      </WouterRouter>
    </QueryClientProvider>
  );
}

export default App;
