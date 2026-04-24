import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useTheme } from '@/contexts/ThemeContext';
import { useEffect, useState } from 'react';
import { usersApi } from '@/services/firestore';
import type { User } from '@/types';

export default function Moderation() {
  const { colors } = useTheme();
  const [loading, setLoading] = useState(true);
  const [banned, setBanned] = useState<User[]>([]);

  useEffect(() => {
    const unsubscribe = usersApi.realTime((rows) => {
      setBanned(rows.filter((u: any) => (u as any).banned === true));
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  return (
    <View style={[{ flex: 1, backgroundColor: colors.background }, styles.container]}>
      <Text style={[styles.title, { color: colors.text }]}>Modération</Text>
      {loading ? (
        <ActivityIndicator color={colors.primary} />
      ) : (
        <FlatList
          data={banned}
          keyExtractor={(i) => i.id}
          renderItem={({ item }) => (
            <View style={[styles.item, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View>
                <Text style={[styles.name, { color: colors.text }]}>{item.name}</Text>
                <Text style={{ color: colors.textSecondary }}>{item.email}</Text>
              </View>
              <TouchableOpacity
                onPress={() =>
                  Alert.alert('Info', `Utilisateur banni: ${item.name}`)
                }
              >
                <Text style={{ color: colors.primary, fontWeight: '700' }}>Voir</Text>
              </TouchableOpacity>
            </View>
          )}
          ListEmptyComponent={
            <Text style={{ color: colors.textMuted, textAlign: 'center', marginTop: 24 }}>
              Aucun utilisateur banni.
            </Text>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  item: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 12,
  },
  name: { fontSize: 15, fontWeight: '800' },
});

