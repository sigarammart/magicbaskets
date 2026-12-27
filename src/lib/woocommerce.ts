const STORE_URL = (process.env.EXPO_PUBLIC_WOOCOMMERCE_STORE_URL ?? "https://magicbaskets.in").replace(/\/$/, "");

export type StoreImage = { id: number; src: string; alt?: string };
export type StoreCategory = {
  id: number;
  name: string;
  slug: string;
  count?: number;
  image?: { id?: number; src: string; alt?: string } | null;
};
export type StoreProduct = {
  id: number;
  name: string;
  slug: string;
  permalink: string;
  description: string;
  short_description: string;
  prices: {
    price: string;
    regular_price: string;
    sale_price: string;
    currency_code: string;
    currency_symbol: string;
    currency_minor_unit: number;
  };
  images: StoreImage[];
  categories: { id: number; name: string; slug: string }[];
  is_in_stock: boolean;
  is_on_sale?: boolean;
};

async function storeRequest<T>(path: string): Promise<T> {
  const response = await fetch(`${STORE_URL}/wp-json/wc/store/v1${path}`, {
    headers: { Accept: "application/json" }
  });
  if (!response.ok) {
    const detail = response.status === 403
      ? "The store API denied this request. Check your hosting firewall or security rules."
      : `WooCommerce Store API returned ${response.status}.`;
    throw new Error(detail);
  }
  return response.json() as Promise<T>;
}

export function getProducts(params: Record<string, string | number | boolean> = {}) {
  const query = new URLSearchParams(
    Object.entries(params).map(([key, value]) => [key, String(value)])
  ).toString();
  return storeRequest<StoreProduct[]>(`/products${query ? `?${query}` : ""}`);
}

export function getProduct(productId: number) {
  return storeRequest<StoreProduct>(`/products/${productId}`);
}

export function getProductCategories() {
  return storeRequest<StoreCategory[]>("/products/categories?per_page=100&hide_empty=true");
}

export function formatStorePrice(prices: StoreProduct["prices"]) {
  const minorUnit = Number.isInteger(prices.currency_minor_unit) ? prices.currency_minor_unit : 2;
  const amount = Number(prices.price) / Math.pow(10, minorUnit);
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: prices.currency_code || "INR",
    maximumFractionDigits: minorUnit
  }).format(amount);
}
