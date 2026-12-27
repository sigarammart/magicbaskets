import { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Image, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import { formatStorePrice, getProducts, StoreProduct } from "../../src/lib/woocommerce";

export default function CategoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [products, setProducts] = useState<StoreProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getProducts({ category: id, per_page: 50, orderby: "date", order: "desc" })
      .then((items) => active && setProducts(items))
      .catch((err: unknown) => active && setError(err instanceof Error ? err.message : "Unable to load products."))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [id]);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.back}><Text style={styles.backText}>‹</Text></Pressable>
        <Text style={styles.title}>Category products</Text>
        <View style={{ width: 40 }} />
      </View>
      {loading ? <ActivityIndicator color="#8B5E45" style={styles.loader} /> : error ? <Text style={styles.message}>{error}</Text> : (
        <FlatList
          data={products}
          numColumns={2}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.grid}
          columnWrapperStyle={styles.row}
          renderItem={({ item }) => (
            <Pressable style={styles.card} onPress={() => router.push(`/product/${item.id}`)}>
              {item.images[0]?.src ? <Image source={{ uri: item.images[0].src }} style={styles.image} /> : <View style={[styles.image, styles.placeholder]}><Text style={styles.initial}>M</Text></View>}
              <Text style={styles.name} numberOfLines={2}>{item.name}</Text>
              <Text style={styles.price}>{formatStorePrice(item.prices)}</Text>
              {!item.is_in_stock && <Text style={styles.stock}>Out of stock</Text>}
            </Pressable>
          )}
          ListEmptyComponent={<Text style={styles.message}>No products found in this category.</Text>}
        />
      )}
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#FFF9F3" },
  header: { paddingHorizontal: 16, paddingVertical: 12, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  back: { width: 40, height: 40, borderRadius: 20, backgroundColor: "#F2E5D9", alignItems: "center", justifyContent: "center" },
  backText: { color: "#573A2B", fontSize: 28, lineHeight: 30 },
  title: { color: "#38251D", fontWeight: "800", fontSize: 17 },
  loader: { marginTop: 50 },
  grid: { padding: 14, paddingBottom: 30 },
  row: { gap: 12 },
  card: { flex: 1, backgroundColor: "#FFFFFF", borderRadius: 15, borderWidth: 1, borderColor: "#F0E5DC", padding: 9, marginBottom: 12 },
  image: { width: "100%", height: 155, borderRadius: 10, backgroundColor: "#F4EBDD" },
  placeholder: { alignItems: "center", justifyContent: "center" },
  initial: { color: "#8A6049", fontSize: 27, fontWeight: "800" },
  name: { color: "#493329", fontWeight: "700", fontSize: 12, lineHeight: 17, marginTop: 9, minHeight: 34 },
  price: { color: "#6B4634", fontWeight: "800", fontSize: 14, marginTop: 5 },
  stock: { color: "#A14D3C", fontSize: 10, marginTop: 4 },
  message: { color: "#875D4D", textAlign: "center", padding: 24, fontSize: 13 }
});
