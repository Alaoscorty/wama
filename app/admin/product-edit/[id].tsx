import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/contexts/ThemeContext';
import { Colors } from '@/theme/colors';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { productsApi } from '@/services/firestore';
import type { Product } from '@/types';

export default function AdminProductEdit() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const productId = id || '';
  const { colors } = useTheme();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [storeId, setStoreId] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('0');
  const [isAvailable, setIsAvailable] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);

  useEffect(() => {
    if (!productId) return;
    setLoading(true);
    productsApi
      .getAll()
      .then((rows) => rows.find((p) => p.id === productId) || null)
      .then((p) => {
        if (!p) return;
        setStoreId(p.storeId || '');
        setName(p.name || '');
        setCategory(p.category || '');
        setDescription(p.description || '');
        setPrice(String(p.price || 0));
        setIsAvailable(!!p.isAvailable);
        setIsFeatured(!!p.isFeatured);
      })
      .catch((e) => console.warn('Load product failed:', e))
      .finally(() => setLoading(false));
  }, [productId]);

  const canSave = useMemo(() => !!productId && !!storeId.trim() && !!name.trim() && Number(price) > 0, [productId, storeId, name, price]);

  const save = async () => {
    if (!canSave) return;
    setSaving(true);
    try {
      await productsApi.update(productId, {
        storeId: storeId.trim(),
        name: name.trim(),
        category: category.trim() || 'Autre',
        description: description.trim(),
        price: Number(price),
        isAvailable,
        isFeatured,
      } as Partial<Product>);
      Alert.alert('OK', 'Produit mis à jour.');
      router.back();
    } catch (e: any) {
      console.warn('Admin product update failed:', e);
      const msg = e?.code === 'permission-denied' ? 'Permission refusée.' : 'Modification impossible.';
      Alert.alert('Erreur', msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
        <Text style={[styles.title, { color: colors.text }]}>Modifier produit</Text>

        {loading ? (
          <Text style={{ color: colors.textMuted }}>Chargement...</Text>
        ) : (
          <>
            <Field label="StoreId (shop)" value={storeId} onChangeText={setStoreId} colors={colors} />
            <Field label="Nom" value={name} onChangeText={setName} colors={colors} />
            <Field label="Catégorie" value={category} onChangeText={setCategory} colors={colors} />
            <Field label="Description" value={description} onChangeText={setDescription} colors={colors} multiline />
            <Field label="Prix (FCFA)" value={price} onChangeText={setPrice} colors={colors} keyboardType="numeric" />

            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TogglePill label="Disponible" on={isAvailable} setOn={setIsAvailable} />
              <TogglePill label="Populaire" on={isFeatured} setOn={setIsFeatured} />
            </View>

            <TouchableOpacity
              disabled={!canSave || saving}
              style={[
                styles.saveBtn,
                { backgroundColor: canSave ? Colors.blue[500] : colors.border, opacity: saving ? 0.7 : 1 },
              ]}
              onPress={save}
            >
              <Text style={styles.saveText}>{saving ? 'Enregistrement...' : 'Enregistrer'}</Text>
            </TouchableOpacity>
          </>
        )}

        <TouchableOpacity style={[styles.cancelBtn, { borderColor: colors.border }]} onPress={() => router.back()}>
          <Text style={{ color: colors.text }}>Retour</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

function Field(props: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  colors: any;
  multiline?: boolean;
  keyboardType?: any;
}) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={{ fontWeight: '700', color: props.colors.text }}>{props.label}</Text>
      <TextInput
        value={props.value}
        onChangeText={props.onChangeText}
        placeholder={props.label}
        placeholderTextColor={props.colors.textMuted}
        keyboardType={props.keyboardType}
        multiline={props.multiline}
        style={[
          styles.input,
          {
            borderColor: props.colors.border,
            backgroundColor: props.colors.input,
            color: props.colors.text,
            minHeight: props.multiline ? 92 : undefined,
            textAlignVertical: props.multiline ? 'top' : 'center',
          },
        ]}
      />
    </View>
  );
}

function TogglePill({ label, on, setOn }: { label: string; on: boolean; setOn: (b: boolean) => void }) {
  return (
    <TouchableOpacity
      onPress={() => setOn(!on)}
      style={[
        styles.pill,
        { backgroundColor: on ? 'rgba(34,197,94,0.12)' : 'rgba(0,0,0,0.05)', borderColor: on ? '#22C55E' : 'rgba(0,0,0,0.08)' },
      ]}
    >
      <Text style={{ fontWeight: '800', color: on ? '#16A34A' : '#111827' }}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  title: { fontSize: 20, fontWeight: '900' },
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 12 },
  pill: { paddingHorizontal: 12, paddingVertical: 10, borderRadius: 999, borderWidth: 1 },
  saveBtn: { borderRadius: 12, padding: 14, alignItems: 'center', marginTop: 8 },
  saveText: { color: '#FFF', fontWeight: '900' },
  cancelBtn: { borderRadius: 12, padding: 14, alignItems: 'center', borderWidth: 1 },
});

