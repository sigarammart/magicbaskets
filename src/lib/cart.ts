import AsyncStorage from "@react-native-async-storage/async-storage";

const STORE_URL = (process.env.EXPO_PUBLIC_WOOCOMMERCE_STORE_URL ?? "https://magicbaskets.in").replace(/\/$/, "");
const CART_TOKEN_KEY = "magicbaskets.woocommerce.cart-token";
const CART_NONCE_KEY = "magicbaskets.woocommerce.cart-nonce";

export type CartItem = {
  key: string; id: number; name: string; quantity: number; permalink?: string;
  images?: { id: number; src: string; thumbnail?: string; alt?: string }[];
  prices: { price: string; regular_price?: string; currency_code: string; currency_symbol: string; currency_minor_unit: number };
  totals: { line_subtotal: string; line_total: string; currency_code: string; currency_symbol: string; currency_minor_unit: number };
};
export type StoreCart = {
  items: CartItem[]; items_count: number; needs_payment?: boolean; needs_shipping?: boolean;
  totals: { total_items: string; total_discount: string; total_shipping: string; total_price: string; currency_code: string; currency_symbol: string; currency_minor_unit: number };
};

async function saveResponseTokens(response: Response) {
  const cartToken = response.headers.get("Cart-Token");
  const nonce = response.headers.get("Nonce");
  if (cartToken) await AsyncStorage.setItem(CART_TOKEN_KEY, cartToken);
  if (nonce) await AsyncStorage.setItem(CART_NONCE_KEY, nonce);
}
async function cartRequest<T>(path: string, method: "GET" | "POST" = "GET", body?: Record<string, string | number>) {
  const [cartToken, nonce] = await Promise.all([AsyncStorage.getItem(CART_TOKEN_KEY), AsyncStorage.getItem(CART_NONCE_KEY)]);
  const headers: Record<string, string> = { Accept: "application/json" };
  if (method === "POST") headers["Content-Type"] = "application/json";
  if (cartToken) headers["Cart-Token"] = cartToken;
  if (nonce) headers.Nonce = nonce;
  const response = await fetch(`${STORE_URL}/wp-json/wc/store/v1${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined });
  await saveResponseTokens(response);
  if (!response.ok) {
    let message = `WooCommerce cart request failed (${response.status}).`;
    try { const payload = await response.json(); if (payload?.message) message = payload.message; } catch {}
    throw new Error(message);
  }
  return response.json() as Promise<T>;
}
export function getCart() { return cartRequest<StoreCart>("/cart"); }
export function addCartItem(productId: number, quantity = 1) { return cartRequest<StoreCart>("/cart/add-item", "POST", { id: productId, quantity }); }
export function updateCartItem(key: string, quantity: number) { return cartRequest<StoreCart>("/cart/update-item", "POST", { key, quantity }); }
export function removeCartItem(key: string) { return cartRequest<StoreCart>("/cart/remove-item", "POST", { key }); }
export function formatCartAmount(value: string, currencyCode: string, minorUnit: number) {
  const amount = Number(value) / Math.pow(10, minorUnit);
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: currencyCode || "INR", maximumFractionDigits: minorUnit }).format(amount);
}
