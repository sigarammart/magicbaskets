import { useCallback } from "react";
import { ActivityIndicator, FlatList, Image, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useFocusEffect } from "expo-router";
import { formatCartAmount } from "../src/lib/cart";
import { useCart } from "../src/context/CartContext";
export default function CartScreen() {
  const { cart, loading, busy, error, refresh, updateItem, removeItem } = useCart();
  useFocusEffect(useCallback(() => { void refresh(); }, [refresh]));
  const currency = cart?.totals.currency_code || "INR";
  const minor = cart?.totals.currency_minor_unit ?? 2;
  return <SafeAreaView style={styles.safe}>
    <View style={styles.header}>
      <Pressable onPress={() => router.back()} style={styles.back}><Text style={styles.backText}>‹</Text></Pressable>
      <Text style={styles.title}>Your basket</Text><Text style={styles.count}>{cart?.items_count ?? 0} items</Text>
    </View>
    {loading && !cart ? <ActivityIndicator color="#8B5E45" style={styles.loader} /> : <>
      {!!error && <View style={styles.error}><Text style={styles.errorText}>{error}</Text><Pressable onPress={() => void refresh()}><Text style={styles.retry}>Retry</Text></Pressable></View>}
      <FlatList data={cart?.items ?? []} keyExtractor={(item) => item.key} contentContainerStyle={styles.list}
        renderItem={({ item }) => <View style={styles.item}>
          {item.images?.[0]?.src ? <Image source={{ uri: item.images[0].src }} style={styles.image} /> : <View style={[styles.image, styles.placeholder]}><Text style={styles.placeholderText}>MB</Text></View>}
          <View style={styles.itemBody}>
            <Text style={styles.itemName} numberOfLines={2}>{item.name}</Text>
            <Text style={styles.itemPrice}>{formatCartAmount(item.totals.line_total, item.totals.currency_code, item.totals.currency_minor_unit)}</Text>
            <View style={styles.actions}>
              <View style={styles.quantity}>
                <Pressable disabled={busy || item.quantity <= 1} onPress={() => void updateItem(item.key, item.quantity - 1).catch(() => undefined)} style={styles.qtyButton}><Text style={styles.qtyText}>−</Text></Pressable>
                <Text style={styles.qtyValue}>{item.quantity}</Text>
                <Pressable disabled={busy} onPress={() => void updateItem(item.key, item.quantity + 1).catch(() => undefined)} style={styles.qtyButton}><Text style={styles.qtyText}>+</Text></Pressable>
              </View>
              <Pressable disabled={busy} onPress={() => void removeItem(item.key).catch(() => undefined)}><Text style={styles.remove}>Remove</Text></Pressable>
            </View>
          </View>
        </View>}
        ListEmptyComponent={<View style={styles.empty}><Text style={styles.emptyTitle}>Your basket is empty</Text><Text style={styles.emptyText}>Find something thoughtful for someone special.</Text><Pressable style={styles.shopButton} onPress={() => router.replace("/")}><Text style={styles.shopButtonText}>Explore gifts</Text></Pressable></View>}
      />
      {!!cart?.items.length && <View style={styles.summary}>
        <View style={styles.totalRow}><Text style={styles.totalLabel}>Items subtotal</Text><Text style={styles.total}>{formatCartAmount(cart.totals.total_items, currency, minor)}</Text></View>
        <Text style={styles.shipping}>Shipping, discounts and taxes are calculated during checkout.</Text>
        <View style={styles.checkoutNotice}><Text style={styles.noticeText}>Your basket is synced with the MagicBaskets store. Checkout and Razorpay will be connected in the next stage.</Text></View>
      </View>}
    </>}
  </SafeAreaView>;
}
const styles = StyleSheet.create({
  safe:{flex:1,backgroundColor:"#FFF9F3"}, header:{paddingHorizontal:16,paddingVertical:12,flexDirection:"row",alignItems:"center",justifyContent:"space-between"},
  back:{width:40,height:40,borderRadius:20,backgroundColor:"#F2E5D9",alignItems:"center",justifyContent:"center"},backText:{color:"#573A2B",fontSize:28,lineHeight:30},
  title:{color:"#38251D",fontWeight:"800",fontSize:19},count:{color:"#967E6D",fontSize:11},loader:{marginTop:55},list:{padding:16,paddingBottom:20,flexGrow:1},
  item:{flexDirection:"row",backgroundColor:"#FFFFFF",borderRadius:16,padding:11,marginBottom:12,borderWidth:1,borderColor:"#F0E5DC"},
  image:{width:96,height:104,borderRadius:11,backgroundColor:"#F4EBDD"},placeholder:{alignItems:"center",justifyContent:"center"},placeholderText:{color:"#8A6049",fontWeight:"800"},
  itemBody:{flex:1,marginLeft:12,justifyContent:"space-between",paddingVertical:2},itemName:{color:"#493329",fontWeight:"700",fontSize:13,lineHeight:18},
  itemPrice:{color:"#6B4634",fontWeight:"800",fontSize:14,marginTop:5},actions:{flexDirection:"row",alignItems:"center",justifyContent:"space-between",marginTop:10},
  quantity:{flexDirection:"row",alignItems:"center",backgroundColor:"#F8F0E8",borderRadius:18},qtyButton:{width:30,height:30,alignItems:"center",justifyContent:"center"},
  qtyText:{color:"#573A2B",fontSize:18,fontWeight:"700"},qtyValue:{minWidth:24,textAlign:"center",color:"#493329",fontWeight:"700",fontSize:12},
  remove:{color:"#A14D3C",fontSize:11,fontWeight:"700",padding:5},empty:{flex:1,alignItems:"center",justifyContent:"center",padding:30},
  emptyTitle:{color:"#38251D",fontSize:20,fontWeight:"800"},emptyText:{color:"#967E6D",fontSize:12,marginTop:8,textAlign:"center"},
  shopButton:{backgroundColor:"#593D32",borderRadius:22,paddingHorizontal:22,paddingVertical:12,marginTop:18},shopButtonText:{color:"#FFF8F0",fontWeight:"800",fontSize:12},
  summary:{padding:18,backgroundColor:"#FFFFFF",borderTopWidth:1,borderTopColor:"#F0E5DC"},totalRow:{flexDirection:"row",justifyContent:"space-between",alignItems:"center"},
  totalLabel:{color:"#735C4D",fontSize:13,fontWeight:"700"},total:{color:"#38251D",fontSize:19,fontWeight:"800"},shipping:{color:"#967E6D",fontSize:10,marginTop:7},
  checkoutNotice:{backgroundColor:"#F4EBDD",borderRadius:12,padding:12,marginTop:13},noticeText:{color:"#735C4D",fontSize:11,lineHeight:17},
  error:{marginHorizontal:16,padding:12,backgroundColor:"#FFF0E9",borderRadius:12},errorText:{color:"#875D4D",fontSize:11},retry:{color:"#75472F",fontWeight:"800",marginTop:5}
});
