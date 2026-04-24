import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/contexts/ThemeContext';
import { Icon } from '@/components/icons';
import { useRouter } from 'expo-router';

export default function CustomerPaymentMethods() {
  const router = useRouter();
  const { colors } = useTheme();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Icon name="ArrowLeft" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.text }]}>Moyens de paiement</Text>
        <View style={{ width: 44 }} />
      </View>

      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.text, { color: colors.textSecondary }]}>
          Les moyens de paiement sont gérés au moment du checkout (FedaPay / paiement à la livraison).
        </Text>
        <TouchableOpacity onPress={() => Alert.alert('Info', 'Ajout de cartes à venir (Stripe/MoMo)')}>
          <Text style={[styles.link, { color: colors.primary }]}>En savoir plus</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  backBtn: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 18, fontWeight: '700' },
  card: { borderWidth: 1, borderRadius: 16, padding: 16, gap: 12 },
  text: { fontSize: 14, lineHeight: 20 },
  link: { fontSize: 14, fontWeight: '700' },
});

