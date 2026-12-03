import React, { useState } from 'react';
import { Modal, View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';

interface WalletModalProps {
  visible: boolean;
  balance: number;
  onClose: () => void;
  onUpdateBalance: (updater: (prev: number) => number) => void;
}

export function WalletModal({ visible, balance, onClose, onUpdateBalance }: WalletModalProps) {
  const [customAmount, setCustomAmount] = useState('');

  const handleCustom = (isAdd: boolean) => {
    const val = Number(customAmount);
    if (val > 0) {
      onUpdateBalance((b) => (isAdd ? b + val : Math.max(0, b - val)));
      setCustomAmount('');
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.card}>
          <Text style={styles.title}>Управление кошельком</Text>
          <Text style={styles.balance}>Текущий баланс: {balance} ₽</Text>

          <View style={styles.quickRow}>
            {[500, 1000].map((amt) => (
              <TouchableOpacity key={`+${amt}`} style={styles.btnPlus} onPress={() => onUpdateBalance((b) => b + amt)}>
                <Text style={styles.btnText}>+{amt} ₽</Text>
              </TouchableOpacity>
            ))}
            {[500, 1000].map((amt) => (
              <TouchableOpacity
                key={`-${amt}`}
                style={styles.btnMinus}
                onPress={() => onUpdateBalance((b) => Math.max(0, b - amt))}
              >
                <Text style={styles.btnText}>-{amt} ₽</Text>
              </TouchableOpacity>
            ))}
          </View>

          <TextInput
            style={styles.input}
            placeholder="Произвольная сумма ₽"
            keyboardType="numeric"
            value={customAmount}
            onChangeText={setCustomAmount}
          />

          <View style={styles.actionRow}>
            <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#16A34A' }]} onPress={() => handleCustom(true)}>
              <Text style={styles.actionText}>+ Внести</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#DC2626' }]} onPress={() => handleCustom(false)}>
              <Text style={styles.actionText}>- Списать</Text>
            </TouchableOpacity>
          </View>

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
  card: { backgroundColor: '#FFF', borderRadius: 16, padding: 16 },
  title: { fontSize: 18, fontWeight: 'bold', marginBottom: 10, color: '#0F172A' },
  balance: { fontSize: 16, fontWeight: '600', marginBottom: 12, color: '#2563EB' },
  quickRow: { flexDirection: 'row', gap: 6, marginBottom: 12 },
  btnPlus: { flex: 1, backgroundColor: '#DCFCE7', padding: 8, borderRadius: 8, alignItems: 'center' },
  btnMinus: { flex: 1, backgroundColor: '#FEE2E2', padding: 8, borderRadius: 8, alignItems: 'center' },
  btnText: { fontWeight: '700', fontSize: 12 },
  input: { backgroundColor: '#F8FAFC', padding: 10, borderRadius: 8, borderWidth: 1, borderColor: '#CBD5E1', marginBottom: 10 },
  actionRow: { flexDirection: 'row', gap: 8 },
  actionBtn: { flex: 1, padding: 11, borderRadius: 8, alignItems: 'center' },
  actionText: { color: '#FFF', fontWeight: '600', fontSize: 13 },
  closeBtn: { marginTop: 10, padding: 10, alignItems: 'center', backgroundColor: '#E2E8F0', borderRadius: 8 },
  closeText: { fontWeight: '600', color: '#334155' },
});
