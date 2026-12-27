import { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { useCart } from "../src/context/CartContext";
import { formatStorePrice, getProductCategories, getProducts, StoreCategory, StoreProduct } from "../src/lib/woocommerce";

export default function HomeScreen() {
  const { cart } = useCart();
  const [categories, setCategories] = useState<StoreCategory[]>([]);
  const [products, setProducts] = useState<StoreProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([getProductCategories(), getProducts({ per_page: 8, orderby: "date", order: "desc" })])
      .then(([categoryData, productData]) => {
        if (!active) return;
        setCategories(categoryData);
        setProducts(productData);
      })
      .catch((err: unknown) => active && setError(err instanceof Error ? err.message : "Unable to load the store right now."))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, []);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>THOUGHTFUL GIFTS, BEAUTIFULLY MADE</Text>
            <Text style={styles.brand}>Magic Baskets</Text>
          </View>
          <Pressable style={styles.cart} onPress={() => router.push("/cart")}><Text style={styles.cartText}>Basket {cart?.items_count ? `(${cart.items_count})` : ""}</Text></Pressable>
        </View>
        <View style={styles.hero}>
          <Text style={styles.heroKicker}>MAKE EVERY MOMENT SPECIAL</Text>
          <Text style={styles.heroTitle}>Find a little magic{"\n"}for someone special.</Text>
          <Text style={styles.heroBody}>Explore gifts, accessories and keepsakes from our live store.</Text>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Shop by category</Text>
          <Text style={styles.muted}>{categories.length} categories</Text>
        </View>
        {loading && <ActivityIndicator color="#8B5E45" style={styles.loader} />}
        {!!error && <View style={styles.error}><Text style={styles.errorTitle}>Couldn't load the live store</Text><Text style={styles.errorText}>{error}</Text><Pressable onPress={() => router.replace("/")}><Text style={styles.retry}>Try again</Text></Pressable></View>}
        {!loading && !error && (
          <View style={styles.categoryGrid}>
            {categories.map((category) => (
              <Pressable key={category.id} style={styles.category} onPress={() => router.push(`/category/${category.id}`)}>
                {category.image?.src ? <Image source={{ uri: category.image.src }} style={styles.categoryImage} /> : <View style={styles.categoryPlaceholder}><Text style={styles.categoryInitial}>{category.name.slice(0,1)}</Text></View>}
                <Text style={styles.categoryText} numberOfLines={2}>{category.name}</Text>
                <Text style={styles.categoryCount}>{category.count ?? 0} items</Text>
              </Pressable>
            ))}
          </View>
        )}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recently added</Text>
          <Text style={styles.muted}>From our store</Text>
        </View>
        {loading ? <ActivityIndicator color="#8B5E45" style={styles.loader} /> : (
          <FlatList
            data={products}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => String(item.id)}
            contentContainerStyle={styles.productRail}
            renderItem={({ item }) => (
              <Pressable style={styles.productCard} onPress={() => router.push(`/product/${item.id}`)}>
                {item.images[0]?.src ? <Image source={{ uri: item.images[0].src }} style={styles.productImage} /> : <View style={[styles.productImage, styles.categoryPlaceholder]}><Text style={styles.categoryInitial}>M</Text></View>}
                <Text style={styles.productName} numberOfLines={2}>{item.name}</Text>
                <Text style={styles.price}>{formatStorePrice(item.prices)}</Text>
                {!item.is_in_stock && <Text style={styles.outOfStock}>Out of stock</Text>}
              </Pressable>
            )}
            ListEmptyComponent={!error ? <Text style={styles.muted}>No products are available right now.</Text> : null}
          />
        )}
        <Text style={styles.footer}>Live catalogue and pricing powered by WooCommerce.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#FFF9F3" },
  container: { padding: 18, paddingBottom: 36 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 22 },
  eyebrow: { fontSize: 9, letterSpacing: 1.4, color: "#98745D", fontWeight: "700" },
  brand: { fontSize: 25, fontWeight: "800", color: "#38251D", marginTop: 4 },
  cart: { backgroundColor: "#F2E5D9", paddingHorizontal: 15, paddingVertical: 10, borderRadius: 20 },
  cartText: { color: "#573A2B", fontWeight: "700" },
  hero: { backgroundColor: "#593D32", borderRadius: 24, padding: 23, minHeight: 205, justifyContent: "center" },
  heroKicker: { color: "#EBC9A9", fontSize: 10, fontWeight: "800", letterSpacing: 1.3 },
  heroTitle: { color: "#FFF8F0", fontSize: 28, lineHeight: 35, fontWeight: "800", marginTop: 12 },
  heroBody: { color: "#E9DAD0", fontSize: 13, lineHeight: 20, marginTop: 9, maxWidth: 270 },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline", marginTop: 28, marginBottom: 13 },
  sectionTitle: { color: "#38251D", fontSize: 19, fontWeight: "800" },
  muted: { color: "#967E6D", fontSize: 11 },
  loader: { marginVertical: 24 },
  categoryGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  category: { width: "48%", backgroundColor: "#FFFFFF", borderColor: "#F0E5DC", borderWidth: 1, borderRadius: 15, padding: 10 },
  categoryImage: { width: "100%", height: 92, borderRadius: 10, backgroundColor: "#F4EBDD" },
  categoryPlaceholder: { justifyContent: "center", alignItems: "center", backgroundColor: "#F4EBDD" },
  categoryInitial: { color: "#8A6049", fontSize: 27, fontWeight: "800" },
  categoryText: { color: "#493329", fontSize: 13, fontWeight: "700", marginTop: 9 },
  categoryCount: { color: "#A18A79", fontSize: 10, marginTop: 3 },
  productRail: { gap: 12, paddingRight: 8 },
  productCard: { width: 158, backgroundColor: "#FFFFFF", borderRadius: 15, borderWidth: 1, borderColor: "#F0E5DC", padding: 9 },
  productImage: { width: "100%", height: 142, borderRadius: 10, backgroundColor: "#F4EBDD" },
  productName: { color: "#493329", fontWeight: "700", fontSize: 12, lineHeight: 17, marginTop: 9, minHeight: 34 },
  price: { color: "#6B4634", fontWeight: "800", fontSize: 14, marginTop: 5 },
  outOfStock: { color: "#A14D3C", fontSize: 10, marginTop: 4 },
  error: { backgroundColor: "#FFF0E9", borderRadius: 14, padding: 15, marginTop: 10 },
  errorTitle: { color: "#713C2C", fontWeight: "800", fontSize: 14 },
  errorText: { color: "#875D4D", fontSize: 12, lineHeight: 18, marginTop: 5 },
  retry: { color: "#75472F", fontWeight: "800", marginTop: 10 },
  footer: { textAlign: "center", color: "#A18A79", fontSize: 10, marginTop: 28 }
});
