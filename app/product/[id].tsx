import { useEffect, useState } from "react";
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import { formatStorePrice, getProduct, StoreProduct } from "../../src/lib/woocommerce";
import { useCart } from "../../src/context/CartContext";

export default function ProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [product, setProduct] = useState<StoreProduct | null>(null);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const { addItem, cart } = useCart();

  useEffect(() => {
    let active = true;
    getProduct(Number(id))
      .then((item) => active && setProduct(item))
      .catch((err: unknown) => active && setError(err instanceof Error ? err.message : "Unable to load this product."))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [id]);

  const handleAddToCart = async () => {
    if (!product) return;
    setAdding(true);
    setNotice("");
    setError("");
    try {
      await addItem(product.id, 1);
      setNotice("Added to your basket.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add this item.");
    } finally {
      setAdding(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.back}><Text style={styles.backText}>‹</Text></Pressable>
        <Text style={styles.headerTitle}>Product details</Text>
        <Pressable onPress={() => router.push("/cart")} style={styles.cart}>
          <Text style={styles.cartText}>Basket {cart?.items_count ? `(${cart.items_count})` : ""}</Text>
        </Pressable>
      </View>
      {loading ? <ActivityIndicator color="#8B5E45" style={styles.loader} /> : error && !product ? <Text style={styles.message}>{error}</Text> : product ? (
        <ScrollView contentContainerStyle={styles.content}>
          {Array.isArray(product.images) && product.images.some((image) => !!image?.src) ? (
            product.images.map((image, index) => image?.src ? (
              <Image key={image.id || index} source={{ uri: image.src }} style={styles.image} resizeMode="cover" />
            ) : null)
          ) : (
            <View style={styles.imagePlaceholder}>
              <Text style={styles.message}>No product image available</Text>
            </View>
          )}
          <Text style={styles.name}>{product.name}</Text>
          <Text style={styles.price}>{formatStorePrice(product.prices)}</Text>
          <Text style={[styles.availability, !product.is_in_stock && styles.unavailable]}>{product.is_in_stock ? "In stock" : "Currently out of stock"}</Text>
          <Text style={styles.section}>About this product</Text>
          <Text style={styles.description}>{(product.description || product.short_description || "Product details will be updated soon.").replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&#8217;/g, "’").replace(/&#8220;|&#8221;/g, '"').replace(/\s+/g, " ").trim()}</Text>
          {!!error && <Text style={styles.error}>{error}</Text>}
          {!!notice && <Text style={styles.success}>{notice}</Text>}
          <Pressable disabled={!product.is_in_stock || adding} onPress={() => void handleAddToCart()} style={[styles.addButton, (!product.is_in_stock || adding) && styles.disabled]}>
            <Text style={styles.addButtonText}>{adding ? "Adding…" : product.is_in_stock ? "Add to basket" : "Out of stock"}</Text>
          </Pressable>
          <View style={styles.notice}><Text style={styles.noticeText}>Product information, stock and pricing are loaded from the live WooCommerce store.</Text></View>
        </ScrollView>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#FFF9F3" },
  header: { paddingHorizontal: 16, paddingVertical: 12, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  back: { width: 40, height: 40, borderRadius: 20, backgroundColor: "#F2E5D9", alignItems: "center", justifyContent: "center" },
  backText: { color: "#573A2B", fontSize: 28, lineHeight: 30 },
  headerTitle: { color: "#38251D", fontWeight: "800", fontSize: 17 },
  cart: { backgroundColor: "#F2E5D9", borderRadius: 18, paddingHorizontal: 12, paddingVertical: 10 },
  cartText: { color: "#573A2B", fontSize: 11, fontWeight: "800" },
  loader: { marginTop: 50 },
  content: { padding: 18, paddingBottom: 35 },
  image: { width: "100%", height: 300, borderRadius: 18, backgroundColor: "#F4EBDD", marginBottom: 12 },
  imagePlaceholder: { width: "100%", height: 240, backgroundColor: "#F3F0ED", justifyContent: "center", alignItems: "center", borderRadius: 12, marginBottom: 12 },
  name: { color: "#38251D", fontWeight: "800", fontSize: 22, lineHeight: 29, marginTop: 8 },
  price: { color: "#6B4634", fontWeight: "800", fontSize: 21, marginTop: 10 },
  availability: { color: "#46734E", fontSize: 12, fontWeight: "700", marginTop: 8 },
  unavailable: { color: "#A14D3C" },
  section: { color: "#38251D", fontWeight: "800", fontSize: 16, marginTop: 25, marginBottom: 9 },
  description: { color: "#6F594B", fontSize: 13, lineHeight: 21 },
  addButton: { backgroundColor: "#593D32", borderRadius: 25, paddingVertical: 16, alignItems: "center", marginTop: 22 },
  addButtonText: { color: "#FFF8F0", fontWeight: "800", fontSize: 14 },
  disabled: { opacity: 0.5 },
  error: { color: "#A14D3C", fontSize: 12, marginTop: 12 },
  success: { color: "#46734E", fontWeight: "700", fontSize: 12, marginTop: 12 },
  notice: { backgroundColor: "#F4EBDD", borderRadius: 14, padding: 14, marginTop: 18 },
  noticeText: { color: "#735C4D", fontSize: 11, lineHeight: 17 },
  message: { color: "#875D4D", textAlign: "center", padding: 24, fontSize: 13 }
});
