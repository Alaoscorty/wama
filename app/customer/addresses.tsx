import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/contexts/ThemeContext';
import { useAuth } from '@/contexts/AuthContext';
import { Icon } from '@/components/icons';
import { useRouter } from 'expo-router';
import { Colors } from '@/theme';

export default function CustomerAddresses() {
  const router = useRouter();
  const { colors } = useTheme();
  const { user, updateUser } = useAuth();
  const [street, setStreet] = useState(user?.address?.street || '');
  const [city, setCity] = useState(user?.address?.city || 'Abidjan');
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      await updateUser({
        address: {
          id: user?.address?.id || `addr_${Date.now()}`,
          label: user?.address?.label || 'Maison',
          street,
          city,
          country: user?.address?.country || "Côte d'Ivoire",
          latitude: user?.address?.latitude || 5.36,
          longitude: user?.address?.longitude || -4.008,
        } as any,
      });
      Alert.alert('Succès', 'Adresse enregistrée');
      router.back();
    } catch (e) {
      Alert.alert('Erreur', 'Enregistrement impossible');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Icon name="ArrowLeft" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.text }]}>Mes adresses</Text>
        <View style={{ width: 44 }} />
      </View>

      <View style={styles.content}>
        <Text style={[styles.label, { color: colors.textSecondary }]}>Adresse</Text>
        <TextInput
          style={[styles.input, { backgroundColor: colors.input, borderColor: colors.border, color: colors.text }]}
          value={street}
          onChangeText={setStreet}
          placeholder="Rue, quartier..."
          placeholderTextColor={colors.textMuted}
        />

        <Text style={[styles.label, { color: colors.textSecondary }]}>Ville</Text>
        <TextInput
          style={[styles.input, { backgroundColor: colors.input, borderColor: colors.border, color: colors.text }]}
          value={city}
          onChangeText={setCity}
          placeholder="Ville"
          placeholderTextColor={colors.textMuted}
        />

        <TouchableOpacity
          style={[styles.saveBtn, { backgroundColor: saving ? colors.textMuted : Colors.blue[500] }]}
          onPress={save}
          disabled={saving}
        >
          <Text style={styles.saveText}>{saving ? 'Sauvegarde...' : 'Sauvegarder'}</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16 },
  backBtn: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 18, fontWeight: '700' },
  content: { padding: 16, gap: 12 },
  label: { fontSize: 12, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 },
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12, fontSize: 15 },
  saveBtn: { marginTop: 12, paddingVertical: 14, borderRadius: 12, alignItems: 'center' },
  saveText: { color: '#FFF', fontWeight: '700', fontSize: 15 },
});

