import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/contexts/ThemeContext';
import { useAuth } from '@/contexts/AuthContext';
import { badgesService } from '@/services/badges';

const BADGES = [
  { id: 'a1', title: 'Donner un badge', desc: 'Attribuer un badge manuellement' },
  { id: 'a2', title: 'Retirer un badge', desc: 'Retirer un badge d\'un utilisateur' },
];

export default function AdminBadges() {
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
              await badgesService.adminBadgeAction(user?.id || 'admin', item.id);
              Alert.alert('Action', `${item.title} enregistré`);
            } catch (e) {
              Alert.alert('Erreur', 'Action impossible');
            }
          }}
        >
          <Text style={{ color: colors.primary }}>Action</Text>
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
