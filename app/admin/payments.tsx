import { View, Text, FlatList, StyleSheet } from 'react-native';
import { useTheme } from '@/contexts/ThemeContext';
import { useEffect, useState } from 'react';
import { WalletTransaction } from '@/types';
import { walletApi } from '@/services/wallet';

export default function Payments() {
  const { colors } = useTheme();
  const [transactions, setTransactions] = useState<WalletTransaction[]>([]);

  useEffect(() => {
    void walletApi.getAllTransactions(100).then(setTransactions).catch((e) => {
      console.warn('Load payments failed:', e);
    });
  }, []);

  return (
    <View style={[{ flex: 1, backgroundColor: colors.background }, styles.container]}>
      <Text style={[styles.title, { color: colors.text }]}>Paiements</Text>
      <FlatList
        data={transactions}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={[styles.item, { backgroundColor: colors.card }]}>
            <Text style={{ color: colors.text }}>{item.type} - {item.amount} FCFA</Text>
            <Text style={{ color: colors.textMuted }}>{item.status}</Text>
          </View>
        )}
      />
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
  },
  item: {
    padding: 16,
    marginVertical: 4,
    borderRadius: 8,
  },
});

