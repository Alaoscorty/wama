import { View, Text, FlatList, StyleSheet } from 'react-native';
import { useTheme } from '@/contexts/ThemeContext';
import { useEffect, useState } from 'react';
import { Notification } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import { notificationsApi } from '@/services/notifications';

export default function Notifications() {
  const { colors } = useTheme();
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    // Admin: show latest notifications (global feed)
    const unsubscribe = notificationsApi.realTime(user?.id || 'admin', (rows) => setNotifications(rows));
    return unsubscribe;
  }, [user?.id]);

  return (
    <View style={[{ flex: 1, backgroundColor: colors.background }, styles.container]}>
      <Text style={[styles.title, { color: colors.text }]}>Notifications Admin</Text>
      <FlatList
        data={notifications}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={[styles.item, { backgroundColor: colors.card }]}>
            <Text style={{ color: colors.text, fontWeight: '600' }}>{item.title}</Text>
            <Text style={{ color: colors.textMuted }}>{item.body}</Text>
            <Text style={{ color: colors.primary }}>Type: {item.type}</Text>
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

