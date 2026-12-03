import React, { useState } from 'react';
import { Modal, View, Text, ScrollView, TouchableOpacity, TextInput, Alert, Platform, StyleSheet } from 'react-native';
import { Product } from '../constants/buyListData';

interface CartModalProps {
  visible: boolean;
  products: Product[];
  cart: Record<number, number>;
  finalTotal: number;
  discountApplied: boolean;
  isOverBudget: boolean;
  onClose: () => void;
  onChangeQty: (id: number, delta: number) => void;
  onSetDiscount: (val: boolean) => void;
  onCheckout: (delivery: string, payment: string) => void;
}

export function CartModal({
  visible, products, cart, finalTotal, discountApplied, isOverBudget,
  onClose, onChangeQty, onSetDiscount, onCheckout,
}: CartModalProps) {
  const [checkedItems, setCheckedItems] = useState<Record<number, boolean>>({});
  const [promoInput, setPromoInput] = useState('');
  const [deliveryType, setDeliveryType] = useState<'В магазине' | 'Доставка'>('В магазине');
  const [address, setAddress] = useState('');
  const [paymentType, setPaymentType] = useState<'Картой' | 'Наличными'>('Картой');

  const cartProducts = products.filter((p) => cart[p.id]);

  const handleApplyPromo = () => {
    if (promoInput.trim().toUpperCase() === 'SALE15') {
      onSetDiscount(true);
      Alert.alert('Успех', 'Промокод SALE15 применён! Скидка 15%');
    } else {
      onSetDiscount(false);
      Alert.alert('Неверный код', 'Попробуйте промокод SALE15');
    }
  };

  const handleCopy = () => {
    const lines = cartProducts.map((p) => `${p.icon} ${p.name} (${cart[p.id]} шт) — ${p.price * cart[p.id]} ₽`);
    const text = `Мой список BuyList:\n${lines.join('\n')}\nИтого: ${finalTotal} ₽`;
    if (Platform.OS === 'web' && navigator?.clipboard) navigator.clipboard.writeText(text);
    Alert.alert('📋 Скопировано', text);
  };

  const submitOrder = () => {
    if (cartProducts.length === 0) return;
    if (isOverBudget) return Alert.alert('Недостаточно средств', 'Пополните кошелёк');
    if (deliveryType === 'Доставка' && !address.trim()) return Alert.alert('Ошибка', 'Введите адрес доставки');
    onCheckout(deliveryType === 'Доставка' ? `Доставка (${address})` : 'В магазине', paymentType);
    setCheckedItems({});
    setPromoInput('');
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.card}>
          <Text style={styles.title}>Мой список покупок</Text>
          <ScrollView style={{ maxHeight: 200, marginVertical: 8 }}>
            {cartProducts.length === 0 ? (
              <Text style={styles.empty}>Список пока пуст</Text>
            ) : (
              cartProducts.map((p) => {
                const isChecked = !!checkedItems[p.id];
                return (
                  <View key={p.id} style={styles.itemRow}>
                    <TouchableOpacity onPress={() => setCheckedItems((prev) => ({ ...prev, [p.id]: !isChecked }))} style={{ flex: 1 }}>
                      <Text style={[styles.itemName, isChecked && styles.checked]}>
                        {isChecked ? '☑️' : '⬜'} {p.icon} {p.name} ({p.price * cart[p.id]} ₽)
                      </Text>
                    </TouchableOpacity>
                    <View style={styles.qtyRow}>
                      <TouchableOpacity style={styles.qtyBtn} onPress={() => onChangeQty(p.id, -1)}><Text>-</Text></TouchableOpacity>
                      <Text style={{ fontWeight: '700', marginHorizontal: 8 }}>{cart[p.id]}</Text>
                      <TouchableOpacity style={styles.qtyBtn} onPress={() => onChangeQty(p.id, 1)}><Text>+</Text></TouchableOpacity>
                    </View>
                  </View>
                );
              })
            )}
          </ScrollView>

          <View style={styles.row}>
            <TextInput style={[styles.input, { flex: 1 }]} placeholder="Промокод SALE15" value={promoInput} onChangeText={setPromoInput} />
            <TouchableOpacity style={styles.blueBtn} onPress={handleApplyPromo}><Text style={styles.whiteText}>Ок</Text></TouchableOpacity>
          </View>

          <View style={styles.row}>
            {(['В магазине', 'Доставка'] as const).map((t) => (
              <TouchableOpacity key={t} style={[styles.chip, deliveryType === t && styles.chipActive]} onPress={() => setDeliveryType(t)}>
                <Text style={deliveryType === t ? styles.whiteText : {}}>{t}</Text>
              </TouchableOpacity>
            ))}
          </View>
          {deliveryType === 'Доставка' && (
            <TextInput style={styles.input} placeholder="Адрес доставки..." value={address} onChangeText={setAddress} />
          )}

          <View style={styles.row}>
            {(['Картой', 'Наличными'] as const).map((p) => (
              <TouchableOpacity key={p} style={[styles.chip, paymentType === p && styles.chipActive]} onPress={() => setPaymentType(p)}>
                <Text style={paymentType === p ? styles.whiteText : {}}>{p}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.total}>Итого: {finalTotal} ₽ {discountApplied ? '(скидка 15%)' : ''}</Text>
          <View style={styles.row}>
            <TouchableOpacity style={[styles.blueBtn, { backgroundColor: '#475569' }]} onPress={handleCopy}>
              <Text style={styles.whiteText}>📋 Скопировать</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.blueBtn, { flex: 1, backgroundColor: isOverBudget ? '#94A3B8' : '#16A34A' }]} onPress={submitOrder}>
              <Text style={styles.whiteText}>Оплатить и сохранить чек</Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity style={styles.closeBtn} onPress={onClose}><Text style={styles.closeText}>Закрыть</Text></TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 16 },
  card: { backgroundColor: '#FFF', borderRadius: 16, padding: 16 },
  title: { fontSize: 18, fontWeight: 'bold', color: '#0F172A' },
  empty: { color: '#64748B', textAlign: 'center', marginVertical: 20 },
  itemRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderColor: '#F1F5F9' },
  itemName: { fontSize: 13, color: '#0F172A' },
  checked: { textDecorationLine: 'line-through', color: '#94A3B8' },
  qtyRow: { flexDirection: 'row', alignItems: 'center' },
  qtyBtn: { backgroundColor: '#E2E8F0', width: 26, height: 26, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', gap: 8, marginBottom: 8, alignItems: 'center' },
  input: { backgroundColor: '#F8FAFC', padding: 9, borderRadius: 8, borderWidth: 1, borderColor: '#CBD5E1', marginBottom: 6 },
  blueBtn: { backgroundColor: '#2563EB', padding: 10, borderRadius: 8, alignItems: 'center' },
  whiteText: { color: '#FFF', fontWeight: '600', fontSize: 12 },
  chip: { flex: 1, padding: 8, borderRadius: 8, borderWidth: 1, borderColor: '#CBD5E1', alignItems: 'center' },
  chipActive: { backgroundColor: '#2563EB', borderColor: '#2563EB' },
  total: { fontSize: 16, fontWeight: 'bold', marginVertical: 6 },
  closeBtn: { marginTop: 8, padding: 10, alignItems: 'center', backgroundColor: '#E2E8F0', borderRadius: 8 },
  closeText: { fontWeight: '600', color: '#334155' },
});
