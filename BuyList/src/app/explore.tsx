import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  Switch,
  Image,
  Platform,
} from 'react-native';
import { AuthForm, UserProfile } from '../components/AuthForm';

const AVATAR_PRESETS = ['🧑‍💻', '😎', '🦊', '🐱', '🐼', '🦁', '🚀', '💎'];

export default function ProfileScreen() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.localStorage) {
      const savedUser = localStorage.getItem('buylist_user');
      if (savedUser) setUser(JSON.parse(savedUser));
    }
  }, []);

  const handleSaveUser = (updatedUser: UserProfile | null) => {
    setUser(updatedUser);
    if (typeof window !== 'undefined' && window.localStorage) {
      if (updatedUser) {
        localStorage.setItem('buylist_user', JSON.stringify(updatedUser));
        const rawAccounts = localStorage.getItem('buylist_accounts');
        if (rawAccounts) {
          const accounts = JSON.parse(rawAccounts);
          if (accounts[updatedUser.email]) {
            accounts[updatedUser.email] = { ...accounts[updatedUser.email], ...updatedUser };
            localStorage.setItem('buylist_accounts', JSON.stringify(accounts));
          }
        }
      } else {
        localStorage.removeItem('buylist_user');
      }
    }
  };

  const handlePickImageWeb = () => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e: any) => {
      const file = e.target?.files?.[0];
      if (!file || !user) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          handleSaveUser({ ...user, avatar: reader.result });
          setShowAvatarPicker(false);
        }
      };
      reader.readAsDataURL(file);
    };
    input.click();
  };

  if (!user) {
    return (
      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
          <AuthForm onSuccess={(profile) => handleSaveUser(profile)} />
        </ScrollView>
      </SafeAreaView>
    );
  }

  const isImageAvatar = user.avatar && user.avatar.startsWith('data:image');
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.profileContainer}>
        <View style={styles.profileHeader}>
          <TouchableOpacity style={styles.avatar} onPress={() => setShowAvatarPicker(!showAvatarPicker)}>
            {isImageAvatar ? (
              <Image source={{ uri: user.avatar }} style={styles.avatarImage} />
            ) : (
              <Text style={styles.avatarText}>
                {user.avatar ? user.avatar : user.name[0]?.toUpperCase() || 'U'}
              </Text>
            )}
            <View style={styles.cameraBadge}>
              <Text style={{ fontSize: 10 }}>📷</Text>
            </View>
          </TouchableOpacity>

          <View style={{ flex: 1 }}>
            <Text style={styles.userName}>{user.name}</Text>
            <Text style={styles.userEmail}>{user.email}</Text>
            <TouchableOpacity onPress={() => setShowAvatarPicker(!showAvatarPicker)}>
              <Text style={styles.changeAvatarLink}>
                {showAvatarPicker ? 'Скрыть выбор аватарки' : 'Изменить аватарку'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {showAvatarPicker && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Выберите аватарку</Text>
            <View style={styles.presetsRow}>
              <TouchableOpacity
                style={styles.presetBtn}
                onPress={() => { handleSaveUser({ ...user, avatar: '' }); setShowAvatarPicker(false); }}
              >
                <Text style={{ fontWeight: 'bold', color: '#2563EB' }}>{user.name[0]?.toUpperCase() || 'А'}</Text>
              </TouchableOpacity>
              {AVATAR_PRESETS.map((emoji) => (
                <TouchableOpacity
                  key={emoji}
                  style={styles.presetBtn}
                  onPress={() => { handleSaveUser({ ...user, avatar: emoji }); setShowAvatarPicker(false); }}
                >
                  <Text style={{ fontSize: 22 }}>{emoji}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {Platform.OS === 'web' && (
              <TouchableOpacity style={styles.uploadBtn} onPress={handlePickImageWeb}>
                <Text style={styles.uploadBtnText}>📁 Загрузить своё фото с компьютера</Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.sectionTitle}>Личные данные и доставка</Text>
            <TouchableOpacity onPress={() => setIsEditing(!isEditing)}>
              <Text style={styles.editLink}>{isEditing ? 'Сохранить' : 'Изменить'}</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.label}>Имя</Text>
          <TextInput style={[styles.input, !isEditing && styles.disabled]} editable={isEditing} value={user.name} onChangeText={(t) => handleSaveUser({ ...user, name: t })} />

          <Text style={styles.label}>Телефон</Text>
          <TextInput style={[styles.input, !isEditing && styles.disabled]} editable={isEditing} value={user.phone} onChangeText={(t) => handleSaveUser({ ...user, phone: t })} />

          <Text style={styles.label}>Адрес доставки по умолчанию</Text>
          <TextInput style={[styles.input, !isEditing && styles.disabled]} editable={isEditing} value={user.defaultAddress} onChangeText={(t) => handleSaveUser({ ...user, defaultAddress: t })} />

          <Text style={styles.label}>Планируемый бюджет на месяц (₽)</Text>
          <TextInput style={[styles.input, !isEditing && styles.disabled]} editable={isEditing} keyboardType="numeric" value={user.monthlyBudget} onChangeText={(t) => handleSaveUser({ ...user, monthlyBudget: t })} />

          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Предупреждать о превышении бюджета</Text>
            <Switch value={user.notifyOverBudget} onValueChange={(v) => handleSaveUser({ ...user, notifyOverBudget: v })} />
          </View>
        </View>

        <View style={styles.promoCard}>
          <Text style={styles.promoTitle}>🎁 Ваш персональный промокод</Text>
          <Text style={styles.promoCode}>SALE15</Text>
          <Text style={styles.promoDesc}>Даёт скидку 15% на любой список покупок</Text>
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={() => handleSaveUser(null)}>
          <Text style={styles.logoutBtnText}>Выйти из аккаунта</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FA' },
  profileContainer: { padding: 16, paddingTop: 75 },
  profileHeader: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', padding: 16, borderRadius: 14, marginBottom: 16, borderWidth: 1, borderColor: '#E2E8F0' },
  avatar: { width: 62, height: 62, borderRadius: 31, backgroundColor: '#2563EB', alignItems: 'center', justifyContent: 'center', marginRight: 14, position: 'relative' },
  avatarImage: { width: 62, height: 62, borderRadius: 31 },
  avatarText: { color: '#FFF', fontSize: 26, fontWeight: 'bold' },
  cameraBadge: { position: 'absolute', bottom: -2, right: -2, backgroundColor: '#FFF', width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#CBD5E1' },
  userName: { fontSize: 18, fontWeight: 'bold', color: '#0F172A' },
  userEmail: { fontSize: 13, color: '#64748B' },
  changeAvatarLink: { fontSize: 12, color: '#2563EB', fontWeight: '600', marginTop: 4 },
  presetsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  presetBtn: { width: 42, height: 42, borderRadius: 21, backgroundColor: '#F1F5F9', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#CBD5E1' },
  uploadBtn: { marginTop: 12, backgroundColor: '#EFF6FF', padding: 10, borderRadius: 8, alignItems: 'center', borderWidth: 1, borderColor: '#BFDBFE' },
  uploadBtnText: { color: '#2563EB', fontWeight: '600', fontSize: 13 },
  card: { backgroundColor: '#FFF', padding: 16, borderRadius: 14, borderWidth: 1, borderColor: '#E2E8F0', marginBottom: 16 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#0F172A' },
  editLink: { color: '#2563EB', fontWeight: '600', fontSize: 13 },
  label: { fontSize: 12, fontWeight: '600', color: '#475569', marginBottom: 4, marginTop: 8 },
  input: { backgroundColor: '#F8FAFC', padding: 11, borderRadius: 8, borderWidth: 1, borderColor: '#CBD5E1', color: '#0F172A' },
  disabled: { backgroundColor: '#F1F5F9', color: '#64748B' },
  settingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 16, paddingTop: 12, borderTopWidth: 1, borderColor: '#F1F5F9' },
  settingLabel: { fontSize: 13, color: '#334155', flex: 1, paddingRight: 8 },
  promoCard: { backgroundColor: '#EFF6FF', padding: 16, borderRadius: 14, borderWidth: 1, borderColor: '#BFDBFE', marginBottom: 16, alignItems: 'center' },
  promoTitle: { fontSize: 13, fontWeight: '600', color: '#1E40AF' },
  promoCode: { fontSize: 22, fontWeight: 'bold', color: '#2563EB', marginVertical: 4 },
  promoDesc: { fontSize: 12, color: '#3B82F6', textAlign: 'center' },
  logoutBtn: { backgroundColor: '#FEE2E2', padding: 14, borderRadius: 10, alignItems: 'center', marginBottom: 30 },
  logoutBtnText: { color: '#DC2626', fontWeight: '700' },
});
