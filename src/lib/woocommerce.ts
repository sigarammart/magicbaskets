const STORE_URL = (process.env.EXPO_PUBLIC_WOOCOMMERCE_STORE_URL ?? "https://magicbaskets.in").replace(/\/$/, "");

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
  };
  images: { id: number; src: string; alt: string }[];
  categories: { id: number; name: string; slug: string }[];
  is_in_stock: boolean;
};

async function storeRequest<T>(path: string): Promise<T> {
  const response = await fetch(`${STORE_URL}/wp-json/wc/store/v1${path}`, {
    headers: { Accept: "application/json" }
  });
  if (!response.ok) {
    throw new Error(`WooCommerce Store API error: ${response.status}`);
  }
  return response.json() as Promise<T>;
}

export function getProducts(params = "") {
  return storeRequest<StoreProduct[]>(`/products${params ? `?${params}` : ""}`);
}

export function getProduct(productId: number) {
  return storeRequest<StoreProduct>(`/products/${productId}`);
}

export function getProductCategories() {
  return storeRequest<{ id: number; name: string; slug: string; image?: { src: string } }[]>(
    "/products/categories?per_page=100"
  );
}
