import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { Cart, CartItemInput } from "@workspace/api-client-react";
import { useGetCart, useAddCartItem, useUpdateCartItem, useRemoveCartItem, useClearCart } from "@workspace/api-client-react";
import { useAuth } from "./auth-context";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { getGetCartQueryKey } from "@workspace/api-client-react";

interface CartContextType {
  cart: Cart | undefined;
  isLoading: boolean;
  addItem: (item: CartItemInput) => Promise<void>;
  updateItem: (id: number, quantity: number) => Promise<void>;
  removeItem: (id: number) => Promise<void>;
  clear: () => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

// Guest fallback cart
const emptyCart: Cart = {
  items: [],
  subtotal: 0,
  deliveryCharge: 0,
  packingCharge: 0,
  discount: 0,
  total: 0,
  itemCount: 0
};

export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // If we had a purely API based cart that didn't crash for guests, we could just use it.
  // We'll rely on the API and assume it supports guest sessions via cookies.
  const { data: cart, isLoading } = useGetCart({
    query: {
      queryKey: getGetCartQueryKey(),
      retry: false, // don't retry if it fails (e.g. guest with no cookie yet)
    }
  });

  const addMutation = useAddCartItem();
  const updateMutation = useUpdateCartItem();
  const removeMutation = useRemoveCartItem();
  const clearMutation = useClearCart();

  const addItem = async (item: CartItemInput) => {
    try {
      await addMutation.mutateAsync({ data: item });
      queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
      toast({ title: "Added to cart", description: "Item has been added to your cart." });
    } catch (error) {
      toast({ title: "Failed to add", variant: "destructive" });
    }
  };

  const updateItem = async (id: number, quantity: number) => {
    try {
      await updateMutation.mutateAsync({ id, data: { quantity } });
      queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
    } catch (error) {
      toast({ title: "Failed to update", variant: "destructive" });
    }
  };

  const removeItem = async (id: number) => {
    try {
      await removeMutation.mutateAsync({ id });
      queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
    } catch (error) {
      toast({ title: "Failed to remove", variant: "destructive" });
    }
  };

  const clear = async () => {
    try {
      await clearMutation.mutateAsync();
      queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
    } catch (error) {
      toast({ title: "Failed to clear", variant: "destructive" });
    }
  };

  return (
    <CartContext.Provider value={{
      cart: cart || emptyCart,
      isLoading,
      addItem,
      updateItem,
      removeItem,
      clear
    }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
