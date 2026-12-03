import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, StyleSheet } from 'react-native';

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  defaultAddress: string;
  monthlyBudget: string;
  notifyOverBudget: boolean;
}

interface AuthFormProps {
  onSuccess: (profile: UserProfile) => void;
}

export function AuthForm({ onSuccess }: AuthFormProps) {
  const [isRegisterMode, setIsRegisterMode] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');

  const handleSubmit = () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Ошибка', 'Заполните Email и пароль');
      return;
    }
    if (isRegisterMode && !name.trim()) {
      Alert.alert('Ошибка', 'Введите ваше имя для регистрации');
      return;
    }

    onSuccess({
      name: isRegisterMode ? name.trim() : 'Илья Винокуров',
      email: email.trim(),
      phone: phone.trim() || '+7 (999) 000-00-00',
      defaultAddress: 'г. Якутск, ул. Ленина, д. 1',
      monthlyBudget: '15000',
      notifyOverBudget: true,
    });
    setPassword('');
  };

  return (
    <View style={styles.wrapper}>
      <Text style={styles.logo}>👤</Text>
      <Text style={styles.title}>Личный кабинет BuyList</Text>
      <Text style={styles.subtitle}>
        {isRegisterMode ? 'Создайте аккаунт для сохранения настроек' : 'Войдите в свой аккаунт'}
      </Text>

      <View style={styles.switchRow}>
        <TouchableOpacity style={[styles.switchBtn, isRegisterMode && styles.activeTab]} onPress={() => setIsRegisterMode(true)}>
          <Text style={[styles.switchText, isRegisterMode && styles.activeText]}>Регистрация</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.switchBtn, !isRegisterMode && styles.activeTab]} onPress={() => setIsRegisterMode(false)}>
          <Text style={[styles.switchText, !isRegisterMode && styles.activeText]}>Вход</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        {isRegisterMode && (
          <>
            <Text style={styles.label}>Ваше имя</Text>
            <TextInput style={styles.input} placeholder="Например, Илья" value={name} onChangeText={setName} />
            <Text style={styles.label}>Телефон</Text>
            <TextInput style={styles.input} placeholder="+7 (999) 123-45-67" keyboardType="phone-pad" value={phone} onChangeText={setPhone} />
          </>
        )}
        <Text style={styles.label}>Email</Text>
        <TextInput style={styles.input} placeholder="student@example.ru" autoCapitalize="none" value={email} onChangeText={setEmail} />
        <Text style={styles.label}>Пароль</Text>
        <TextInput style={styles.input} placeholder="••••••••" secureTextEntry value={password} onChangeText={setPassword} />

        <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit}>
          <Text style={styles.submitText}>{isRegisterMode ? 'Зарегистрироваться' : 'Войти'}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { padding: 20, justifyContent: 'center', flexGrow: 1 },
  logo: { fontSize: 48, textAlign: 'center', marginBottom: 8 },
  title: { fontSize: 22, fontWeight: 'bold', textAlign: 'center', color: '#0F172A' },
  subtitle: { fontSize: 13, textAlign: 'center', color: '#64748B', marginBottom: 20, marginTop: 4 },
  switchRow: { flexDirection: 'row', backgroundColor: '#E2E8F0', borderRadius: 10, padding: 4, marginBottom: 16 },
  switchBtn: { flex: 1, paddingVertical: 8, borderRadius: 8, alignItems: 'center' },
  activeTab: { backgroundColor: '#FFF' },
  switchText: { fontWeight: '600', color: '#64748B' },
  activeText: { color: '#2563EB' },
  card: { backgroundColor: '#FFF', padding: 16, borderRadius: 14, borderWidth: 1, borderColor: '#E2E8F0' },
  label: { fontSize: 12, fontWeight: '600', color: '#475569', marginBottom: 4, marginTop: 8 },
  input: { backgroundColor: '#F8FAFC', padding: 11, borderRadius: 8, borderWidth: 1, borderColor: '#CBD5E1' },
  submitBtn: { backgroundColor: '#2563EB', padding: 14, borderRadius: 10, alignItems: 'center', marginTop: 18 },
  submitText: { color: '#FFF', fontWeight: '700', fontSize: 15 },
});
