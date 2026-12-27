import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { addCartItem, getCart, removeCartItem, StoreCart, updateCartItem } from "../lib/cart";
type CartContextValue = {
  cart: StoreCart | null; loading: boolean; busy: boolean; error: string;
  refresh: () => Promise<void>; addItem: (productId: number, quantity?: number) => Promise<void>;
  updateItem: (key: string, quantity: number) => Promise<void>; removeItem: (key: string) => Promise<void>; clearError: () => void;
};
const CartContext = createContext<CartContextValue | undefined>(undefined);
export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<StoreCart | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const refresh = useCallback(async () => {
    try { setCart(await getCart()); setError(""); }
    catch (err) { setError(err instanceof Error ? err.message : "Unable to load your cart."); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { void refresh(); }, [refresh]);
  const mutate = useCallback(async (operation: () => Promise<StoreCart>) => {
    setBusy(true); setError("");
    try { setCart(await operation()); }
    catch (err) { setError(err instanceof Error ? err.message : "Cart update failed."); throw err; }
    finally { setBusy(false); }
  }, []);
  const addItem = useCallback((id: number, quantity = 1) => mutate(() => addCartItem(id, quantity)), [mutate]);
  const updateItem = useCallback((key: string, quantity: number) => mutate(() => updateCartItem(key, quantity)), [mutate]);
  const removeItem = useCallback((key: string) => mutate(() => removeCartItem(key)), [mutate]);
  const clearError = useCallback(() => setError(""), []);
  const value = useMemo(() => ({ cart, loading, busy, error, refresh, addItem, updateItem, removeItem, clearError }),
    [cart, loading, busy, error, refresh, addItem, updateItem, removeItem, clearError]);
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart must be used inside CartProvider");
  return value;
}
