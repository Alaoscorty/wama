import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/contexts/ThemeContext';
import { useAuth } from '@/contexts/AuthContext';
import { badgesService } from '@/services/badges';

const BADGES = [
  { id: 'b1', title: 'Livreur en course', desc: '+5% priorité', price: '5000 FCFA' },
  { id: 'b2', title: 'Livreur pro', desc: '+10% priorité', price: '10000 FCFA' },
  { id: 'b3', title: 'Livreur pro max', desc: '+20% priorité', price: '20000 FCFA' },
];

export default function CustomerBadges() {
  const { colors } = useTheme();
  const { user } = useAuth();

  const renderItem = ({ item }: { item: any }) => (
    <View style={[styles.item, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View>
        <Text style={[styles.title, { color: colors.text }]}>{item.title}</Text>
        <Text style={{ color: colors.textSecondary }}>{item.desc}</Text>
      </View>
      <View style={styles.actions}>
        <TouchableOpacity
          onPress={async () => {
            try {
              if (!user?.id) throw new Error('no-user');
              await badgesService.activateBadge(user.id, item.id, { price: item.price, title: item.title });
              Alert.alert('Activer Badge', `${item.title} activé`);
            } catch (e) {
              Alert.alert('Erreur', 'Activation impossible');
            }
          }}
        >
          <Text style={{ color: colors.primary }}>{item.price}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList data={BADGES} keyExtractor={(i) => i.id} renderItem={renderItem} contentContainerStyle={{ padding: 16 }} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  item: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderRadius: 12, borderWidth: 1, marginBottom: 12 },
  title: { fontSize: 16, fontWeight: '700' },
  actions: { flexDirection: 'row', gap: 12 },
});
