import React from 'react';
import { Modal, View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { Receipt } from '../constants/buyListData';

interface ReceiptsModalProps {
  visible: boolean;
  receipts: Receipt[];
  onClose: () => void;
}

export function ReceiptsModal({ visible, receipts, onClose }: ReceiptsModalProps) {
  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.card}>
          <Text style={styles.title}>Мои чеки и покупки</Text>
          <ScrollView style={styles.list}>
            {receipts.length === 0 ? (
              <Text style={styles.empty}>Чеков пока нет</Text>
            ) : (
              receipts.map((r) => (
                <View key={r.id} style={styles.receiptBox}>
                  <Text style={styles.receiptHeader}>Чек {r.id} от {r.date}</Text>
                  <Text style={styles.receiptMeta}>{r.delivery} • {r.payment}</Text>
                  {r.items.map((it, idx) => (
                    <Text key={idx} style={styles.itemLine}>
                      • {it.name} × {it.count} = {it.price} ₽
                    </Text>
                  ))}
                  <Text style={styles.receiptTotal}>Итого: {r.total} ₽</Text>
                </View>
              ))
            )}
          </ScrollView>
          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <Text style={styles.closeText}>Закрыть</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 16 },
  card: { backgroundColor: '#FFF', borderRadius: 16, padding: 16, maxHeight: '80%' },
  title: { fontSize: 18, fontWeight: 'bold', marginBottom: 10, color: '#0F172A' },
  list: { marginVertical: 8 },
  empty: { color: '#64748B', textAlign: 'center', marginVertical: 20 },
  receiptBox: { backgroundColor: '#F8FAFC', padding: 12, borderRadius: 10, marginBottom: 10, borderWidth: 1, borderColor: '#E2E8F0' },
  receiptHeader: { fontWeight: '700', fontSize: 14, color: '#0F172A' },
  receiptMeta: { fontSize: 12, color: '#475569', marginBottom: 6 },
  itemLine: { fontSize: 12, color: '#334155', marginVertical: 1 },
  receiptTotal: { fontWeight: '700', marginTop: 6, color: '#16A34A', fontSize: 14 },
  closeBtn: { marginTop: 8, padding: 10, alignItems: 'center', backgroundColor: '#E2E8F0', borderRadius: 8 },
  closeText: { fontWeight: '600', color: '#334155' },
});
