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
  const [errorMsg, setErrorMsg] = useState('');

  const handleDeposit = (amount: number) => {
    setErrorMsg('');
    onUpdateBalance((b) => b + amount);
  };

  const handleWithdraw = (amount: number) => {
    if (amount > balance) {
      setErrorMsg(`⚠️ Недостаточно средств! На балансе всего ${balance} ₽.`);
      return;
    }
    setErrorMsg('');
    onUpdateBalance((b) => b - amount);
  };

  const handleCustom = (isAdd: boolean) => {
    const val = Number(customAmount);
    if (!val || val <= 0) {
      setErrorMsg('⚠️ Введите корректную сумму больше 0 ₽');
      return;
    }
    if (isAdd) {
      setErrorMsg('');
      onUpdateBalance((b) => b + val);
      setCustomAmount('');
    } else {
      if (val > balance) {
        setErrorMsg(`⚠️ Нельзя списать ${val} ₽ — на балансе только ${balance} ₽!`);
        return;
      }
      setErrorMsg('');
      onUpdateBalance((b) => b - val);
      setCustomAmount('');
    }
  };

  const handleClose = () => {
    setErrorMsg('');
    setCustomAmount('');
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.card}>
          <Text style={styles.title}>Управление кошельком</Text>
          <Text style={styles.balance}>Текущий баланс: {balance} ₽</Text>

          {errorMsg ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{errorMsg}</Text>
            </View>
          ) : null}

          <View style={styles.quickRow}>
            {[500, 1000].map((amt) => (
              <TouchableOpacity key={`+${amt}`} style={styles.btnPlus} onPress={() => handleDeposit(amt)}>
                <Text style={styles.btnText}>+{amt} ₽</Text>
              </TouchableOpacity>
            ))}
            {[500, 1000].map((amt) => (
              <TouchableOpacity key={`-${amt}`} style={styles.btnMinus} onPress={() => handleWithdraw(amt)}>
                <Text style={styles.btnText}>-{amt} ₽</Text>
              </TouchableOpacity>
            ))}
          </View>

          <TextInput
            style={styles.input}
            placeholder="Произвольная сумма ₽"
            keyboardType="numeric"
            value={customAmount}
            onChangeText={(text) => {
              setCustomAmount(text);
              if (errorMsg) setErrorMsg('');
            }}
          />

          <View style={styles.actionRow}>
            <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#16A34A' }]} onPress={() => handleCustom(true)}>
              <Text style={styles.actionText}>+ Внести</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#DC2626' }]} onPress={() => handleCustom(false)}>
              <Text style={styles.actionText}>- Списать</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.closeBtn} onPress={handleClose}>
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
  title: { fontSize: 18, fontWeight: 'bold', marginBottom: 8, color: '#0F172A' },
  balance: { fontSize: 16, fontWeight: '600', marginBottom: 12, color: '#2563EB' },
  errorBox: { backgroundColor: '#FEE2E2', padding: 10, borderRadius: 8, marginBottom: 12, borderWidth: 1, borderColor: '#FCA5A5' },
  errorText: { color: '#B91C1C', fontSize: 13, fontWeight: '600', textAlign: 'center' },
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
