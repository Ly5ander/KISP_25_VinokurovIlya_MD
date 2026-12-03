import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, TextInput, SafeAreaView, Alert } from 'react-native';
import { INITIAL_PRODUCTS, CATEGORIES, Product, Receipt, detectProductMeta } from '../constants/buyListData';
import { WalletModal } from '../components/WalletModal';
import { CartModal } from '../components/CartModal';
import { ReceiptsModal } from '../components/ReceiptsModal';

export default function HomeScreen() {
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [balance, setBalance] = useState<number>(1500);
  const [cart, setCart] = useState<Record<number, number>>({});
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Все');
  const [newName, setNewName] = useState('');
  const [newWeight, setNewWeight] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [walletModal, setWalletModal] = useState(false);
  const [cartModal, setCartModal] = useState(false);
  const [receiptsModal, setReceiptsModal] = useState(false);
  const [discountApplied, setDiscountApplied] = useState(false);

  // Загрузка чеков и баланса из памяти браузера при запуске
  useEffect(() => {
    if (typeof window !== 'undefined' && window.localStorage) {
      const savedReceipts = localStorage.getItem('buylist_receipts');
      const savedBalance = localStorage.getItem('buylist_balance');
      if (savedReceipts) setReceipts(JSON.parse(savedReceipts));
      if (savedBalance) setBalance(Number(savedBalance));
    }
  }, []);

  // Сохранение чеков и баланса при каждом изменении
  useEffect(() => {
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.setItem('buylist_receipts', JSON.stringify(receipts));
      localStorage.setItem('buylist_balance', String(balance));
    }
  }, [receipts, balance]);

  const detectedMeta = detectProductMeta(newName);
  const totalItems = Object.values(cart).reduce((sum, c) => sum + c, 0);
  const rawTotal = products.reduce((sum, item) => sum + (cart[item.id] || 0) * item.price, 0);
  const finalTotal = discountApplied ? Math.round(rawTotal * 0.85) : rawTotal;
  const isOverBudget = finalTotal > balance;

  const addToCart = (id: number) => setCart((prev) => ({ ...prev, [id]: (prev[id] || 0) + 1 }));

  const changeCartQty = (id: number, delta: number) => {
    setCart((prev) => {
      const next = (prev[id] || 0) + delta;
      if (next <= 0) { const copy = { ...prev }; delete copy[id]; return copy; }
      return { ...prev, [id]: next };
    });
  };

  const handleAddCustom = () => {
    const priceNum = Number(newPrice);
    if (!newName.trim() || priceNum <= 0) return Alert.alert('Ошибка', 'Введите название и цену');
    setProducts([{
      id: Date.now(), name: newName.trim(), weight: newWeight.trim() || detectedMeta.unit,
      price: priceNum, category: detectedMeta.category, icon: detectedMeta.icon, desc: 'Свой товар',
    }, ...products]);
    setNewName(''); setNewWeight(''); setNewPrice('');
  };

  const handleCheckout = (delivery: string, payment: string) => {
    const receiptItems = products.filter((p) => cart[p.id]).map((p) => ({ name: p.name, count: cart[p.id], price: p.price * cart[p.id] }));
    setReceipts([{ id: `№${Math.floor(1000 + Math.random() * 9000)}`, date: new Date().toLocaleString('ru-RU'), items: receiptItems, total: finalTotal, delivery, payment }, ...receipts]);
    setBalance((b) => b - finalTotal);
    setCart({}); setDiscountApplied(false); setCartModal(false); setReceiptsModal(true);
  };

  const filtered = products.filter((i) => (selectedCategory === 'Все' || i.category === selectedCategory) && i.name.toLowerCase().includes(search.toLowerCase()));
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>BuyList</Text>
          <Text style={styles.subtitle}>Умный список покупок и кошелёк</Text>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={styles.balanceText}>Баланс: {balance} ₽</Text>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            <TouchableOpacity style={styles.wBtn} onPress={() => setWalletModal(true)}><Text style={styles.wBtnText}>+ Пополнить</Text></TouchableOpacity>
            <TouchableOpacity style={styles.wBtn} onPress={() => setWalletModal(true)}><Text style={styles.wBtnText}>- Списать</Text></TouchableOpacity>
          </View>
        </View>
      </View>

      <View style={styles.navRow}>
        <TouchableOpacity style={styles.navBtn} onPress={() => setReceiptsModal(true)}><Text style={styles.navBtnText}>🧾 Чеки ({receipts.length})</Text></TouchableOpacity>
        <TouchableOpacity style={[styles.navBtn, isOverBudget && { backgroundColor: '#DC2626' }]} onPress={() => setCartModal(true)}>
          <Text style={styles.navBtnText}>🛒 Список ({totalItems}) • {finalTotal} ₽</Text>
        </TouchableOpacity>
      </View>

      <View style={[styles.banner, isOverBudget && { backgroundColor: '#FEE2E2' }]}>
        <Text style={styles.bannerText}>{isOverBudget ? `⚠️ Не хватает ${finalTotal - balance} ₽!` : '🎁 Скидка 15% по промокоду SALE15'}</Text>
      </View>

      <ScrollView style={{ padding: 16 }}>
        <Text style={styles.secTitle}>Быстрые наборы</Text>
        <View style={styles.row}>
          <TouchableOpacity style={styles.setBtn} onPress={() => { addToCart(1); addToCart(2); addToCart(3); }}><Text style={styles.setText}>🍳 Завтрак</Text></TouchableOpacity>
          <TouchableOpacity style={styles.setBtn} onPress={() => { addToCart(4); addToCart(5); }}><Text style={styles.setText}>🍗 Ужин</Text></TouchableOpacity>
          <TouchableOpacity style={styles.setBtn} onPress={() => addToCart(7)}><Text style={styles.setText}>🧼 Уборка</Text></TouchableOpacity>
        </View>

        <Text style={styles.secTitle}>Добавить свой товар</Text>
        <View style={styles.formBox}>
          <View style={styles.row}>
            <View style={styles.iconBox}><Text style={{ fontSize: 20 }}>{detectedMeta.icon}</Text></View>
            <TextInput style={[styles.input, { flex: 2 }]} placeholder="Название (Мёд)" value={newName} onChangeText={setNewName} />
            <TextInput style={[styles.input, { flex: 1 }]} placeholder={detectedMeta.unit} value={newWeight} onChangeText={setNewWeight} />
          </View>
          <View style={styles.row}>
            <TextInput style={[styles.input, { flex: 1 }]} placeholder="Цена ₽" keyboardType="numeric" value={newPrice} onChangeText={setNewPrice} />
            <TouchableOpacity style={styles.addCustomBtn} onPress={handleAddCustom}><Text style={styles.navBtnText}>+ {detectedMeta.category}</Text></TouchableOpacity>
          </View>
        </View>
        <TextInput style={styles.searchInput} placeholder="Поиск товаров..." value={search} onChangeText={setSearch} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
          {CATEGORIES.map((c) => (
            <TouchableOpacity key={c} style={[styles.chip, selectedCategory === c && styles.chipActive]} onPress={() => setSelectedCategory(c)}>
              <Text style={selectedCategory === c ? { color: '#FFF', fontWeight: '600' } : { color: '#334155' }}>{c}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={styles.grid}>
          {filtered.map((item) => {
            const count = cart[item.id] || 0;
            return (
              <View key={item.id} style={styles.card}>
                <Text style={{ fontSize: 26 }}>{item.icon}</Text>
                <Text style={styles.cardTitle}>{item.name}</Text>
                <Text style={styles.cardDesc}>{item.weight} • {item.desc}</Text>
                <Text style={styles.cardPrice}>{item.price} ₽</Text>
                <TouchableOpacity style={[styles.cardBtn, count > 0 && { backgroundColor: '#16A34A' }]} onPress={() => addToCart(item.id)}>
                  <Text style={[styles.setText, count > 0 && { color: '#FFF' }]}>{count > 0 ? `В списке (${count}) ✓` : 'В список'}</Text>
                </TouchableOpacity>
              </View>
            );
          })}
        </View>
      </ScrollView>

      <WalletModal visible={walletModal} balance={balance} onClose={() => setWalletModal(false)} onUpdateBalance={setBalance} />
      <CartModal visible={cartModal} products={products} cart={cart} finalTotal={finalTotal} discountApplied={discountApplied} isOverBudget={isOverBudget} onClose={() => setCartModal(false)} onChangeQty={changeCartQty} onSetDiscount={setDiscountApplied} onCheckout={handleCheckout} />
      <ReceiptsModal visible={receiptsModal} receipts={receipts} onClose={() => setReceiptsModal(false)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FA' },
  header: { flexDirection: 'row', justifyContent: 'space-between', padding: 16, paddingTop: 75, backgroundColor: '#FFF' },
  title: { fontSize: 22, fontWeight: 'bold', color: '#1E293B' },
  subtitle: { fontSize: 12, color: '#64748B' },
  balanceText: { fontSize: 15, fontWeight: '700', marginBottom: 4 },
  wBtn: { backgroundColor: '#E2E8F0', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  wBtnText: { fontSize: 11, fontWeight: '600' },
  navRow: { flexDirection: 'row', gap: 10, paddingHorizontal: 16, paddingBottom: 12, backgroundColor: '#FFF' },
  navBtn: { flex: 1, backgroundColor: '#2563EB', padding: 10, borderRadius: 8, alignItems: 'center' },
  navBtnText: { color: '#FFF', fontWeight: '600', fontSize: 12 },
  banner: { backgroundColor: '#DBEAFE', padding: 9, marginHorizontal: 16, marginTop: 8, borderRadius: 8 },
  bannerText: { fontSize: 12, textAlign: 'center', fontWeight: '500' },
  secTitle: { fontSize: 15, fontWeight: '700', marginBottom: 8 },
  row: { flexDirection: 'row', gap: 8, marginBottom: 10, alignItems: 'center' },
  setBtn: { flex: 1, backgroundColor: '#FFF', padding: 10, borderRadius: 8, alignItems: 'center', borderWidth: 1, borderColor: '#E2E8F0' },
  setText: { fontSize: 12, fontWeight: '600' },
  formBox: { backgroundColor: '#FFF', padding: 10, borderRadius: 12, marginBottom: 12, borderWidth: 1, borderColor: '#E2E8F0' },
  iconBox: { width: 40, height: 40, backgroundColor: '#F1F5F9', borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  input: { backgroundColor: '#F8FAFC', padding: 9, borderRadius: 8, borderWidth: 1, borderColor: '#CBD5E1' },
  addCustomBtn: { backgroundColor: '#2563EB', padding: 11, borderRadius: 8 },
  searchInput: { backgroundColor: '#FFF', padding: 10, borderRadius: 8, borderWidth: 1, borderColor: '#CBD5E1', marginBottom: 10 },
  chip: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, backgroundColor: '#E2E8F0', marginRight: 8 },
  chipActive: { backgroundColor: '#2563EB' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', paddingBottom: 30 },
  card: { width: '48%', backgroundColor: '#FFF', padding: 12, borderRadius: 12, marginBottom: 12, borderWidth: 1, borderColor: '#E2E8F0' },
  cardTitle: { fontSize: 14, fontWeight: '700', marginTop: 4 },
  cardDesc: { fontSize: 11, color: '#64748B', marginVertical: 4 },
  cardPrice: { fontSize: 15, fontWeight: '700', color: '#2563EB', marginBottom: 8 },
  cardBtn: { backgroundColor: '#F1F5F9', paddingVertical: 8, borderRadius: 8, alignItems: 'center' },
});