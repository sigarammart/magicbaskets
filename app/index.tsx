import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const categories = ["Gift Hampers", "Jewellery", "Sarees", "Home Decor", "Keychains"];

export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>THOUGHTFUL GIFTS, BEAUTIFULLY MADE</Text>
            <Text style={styles.brand}>Magic Baskets</Text>
          </View>
          <View style={styles.cart}><Text style={styles.cartText}>Cart</Text></View>
        </View>

        <View style={styles.hero}>
          <Text style={styles.heroKicker}>MAKE EVERY MOMENT SPECIAL</Text>
          <Text style={styles.heroTitle}>Find a little magic{"\n"}for someone special.</Text>
          <Text style={styles.heroBody}>Explore handpicked gifts, accessories and keepsakes.</Text>
        </View>

        <Text style={styles.sectionTitle}>Shop by category</Text>
        <View style={styles.categoryList}>
          {categories.map((category) => (
            <View key={category} style={styles.category}>
              <Text style={styles.categoryText}>{category}</Text>
              <Text style={styles.chevron}>›</Text>
            </View>
          ))}
        </View>

        <View style={styles.note}>
          <Text style={styles.noteTitle}>Your store, in your pocket</Text>
          <Text style={styles.noteBody}>
            The app foundation is ready. Product listings, live prices, cart and checkout will connect to your WooCommerce store in the next integration step.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#FFF9F3" },
  container: { padding: 20, paddingBottom: 40 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 26 },
  eyebrow: { fontSize: 9, letterSpacing: 1.5, color: "#98745D", fontWeight: "700" },
  brand: { fontSize: 25, fontWeight: "800", color: "#38251D", marginTop: 4 },
  cart: { backgroundColor: "#F2E5D9", paddingHorizontal: 15, paddingVertical: 10, borderRadius: 20 },
  cartText: { color: "#573A2B", fontWeight: "700" },
  hero: { backgroundColor: "#593D32", borderRadius: 24, padding: 24, minHeight: 210, justifyContent: "center" },
  heroKicker: { color: "#EBC9A9", fontSize: 10, fontWeight: "800", letterSpacing: 1.4 },
  heroTitle: { color: "#FFF8F0", fontSize: 29, lineHeight: 35, fontWeight: "800", marginTop: 12 },
  heroBody: { color: "#E9DAD0", fontSize: 13, lineHeight: 20, marginTop: 10, maxWidth: 260 },
  sectionTitle: { color: "#38251D", fontSize: 19, fontWeight: "800", marginTop: 30, marginBottom: 14 },
  categoryList: { gap: 9 },
  category: { backgroundColor: "#FFFFFF", borderColor: "#F0E5DC", borderWidth: 1, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 15, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  categoryText: { color: "#493329", fontSize: 14, fontWeight: "700" },
  chevron: { color: "#A27A60", fontSize: 23, lineHeight: 23 },
  note: { marginTop: 24, padding: 18, backgroundColor: "#F4EBDD", borderRadius: 18 },
  noteTitle: { color: "#50392C", fontWeight: "800", fontSize: 15 },
  noteBody: { color: "#735C4D", fontSize: 12, lineHeight: 18, marginTop: 7 }
});
