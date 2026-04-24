import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/contexts/ThemeContext';
import { Colors } from '@/theme/colors';
import { configService, type AppConfig } from '@/services/config';
import { Skeleton } from '@/components/Skeleton';
import { useRouter } from 'expo-router';
import { Icon } from '@/components/icons';

export default function AdminSettings() {
  const router = useRouter();
  const { colors } = useTheme();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [cfg, setCfg] = useState<AppConfig | null>(null);

  const [commissionRate, setCommissionRate] = useState('0.15');
  const [driverMaxWarnings, setDriverMaxWarnings] = useState('3');
  const [deliveryBaseMinutes, setDeliveryBaseMinutes] = useState('20');
  const [deliveryBufferMinutes, setDeliveryBufferMinutes] = useState('15');

  useEffect(() => {
    const unsub = configService.subscribe((c) => {
      setCfg(c);
      setCommissionRate(String(c.commissionRate));
      setDriverMaxWarnings(String(c.driverMaxWarnings));
      setDeliveryBaseMinutes(String(c.deliveryBaseMinutes));
      setDeliveryBufferMinutes(String(c.deliveryBufferMinutes));
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const canSave = useMemo(() => {
    const cr = Number(commissionRate);
    const mw = Number(driverMaxWarnings);
    const bm = Number(deliveryBaseMinutes);
    const buf = Number(deliveryBufferMinutes);
    return cr >= 0 && cr <= 1 && mw >= 1 && mw <= 20 && bm >= 5 && bm <= 180 && buf >= 0 && buf <= 120;
  }, [commissionRate, driverMaxWarnings, deliveryBaseMinutes, deliveryBufferMinutes]);

  const save = async () => {
    if (!canSave) return;
    setSaving(true);
    try {
      await configService.update({
        commissionRate: Number(commissionRate),
        driverMaxWarnings: Number(driverMaxWarnings),
        deliveryBaseMinutes: Number(deliveryBaseMinutes),
        deliveryBufferMinutes: Number(deliveryBufferMinutes),
      });
      Alert.alert('OK', 'Paramètres enregistrés.');
    } catch (e: any) {
      console.warn('Save config failed:', e);
      const msg = e?.code === 'permission-denied' ? 'Permission refusée.' : 'Enregistrement impossible.';
      Alert.alert('Erreur', msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Icon name="ArrowLeft" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.text }]}>Paramètres</Text>
        <View style={{ width: 44 }} />
      </View>

      {loading ? (
        <View style={{ padding: 16, gap: 12 }}>
          <Skeleton height={18} width="40%" />
          <Skeleton height={44} radius={14} />
          <Skeleton height={44} radius={14} />
          <Skeleton height={44} radius={14} />
          <Skeleton height={44} radius={14} />
        </View>
      ) : (
        <View style={{ padding: 16, gap: 12 }}>
          <Text style={{ color: colors.textMuted }}>
            Ces valeurs pilotent la commission et certains délais (utilisés côté app et fonctions).
          </Text>

          <Field label="Commission (0-1)" value={commissionRate} onChangeText={setCommissionRate} colors={colors} keyboardType="numeric" />
          <Field label="Max warnings livreur" value={driverMaxWarnings} onChangeText={setDriverMaxWarnings} colors={colors} keyboardType="numeric" />
          <Field label="Temps livraison base (minutes)" value={deliveryBaseMinutes} onChangeText={setDeliveryBaseMinutes} colors={colors} keyboardType="numeric" />
          <Field label="Buffer livraison (minutes)" value={deliveryBufferMinutes} onChangeText={setDeliveryBufferMinutes} colors={colors} keyboardType="numeric" />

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
        </View>
      )}
    </SafeAreaView>
  );
}

function Field(props: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  colors: any;
  keyboardType?: any;
}) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={{ fontWeight: '800', color: props.colors.text }}>{props.label}</Text>
      <TextInput
        value={props.value}
        onChangeText={props.onChangeText}
        placeholder={props.label}
        placeholderTextColor={props.colors.textMuted}
        keyboardType={props.keyboardType}
        style={[
          styles.input,
          { borderColor: props.colors.border, backgroundColor: props.colors.input, color: props.colors.text },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16 },
  backBtn: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 18, fontWeight: '900' },
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 12 },
  saveBtn: { borderRadius: 12, padding: 14, alignItems: 'center', marginTop: 8 },
  saveText: { color: '#FFF', fontWeight: '900' },
});

