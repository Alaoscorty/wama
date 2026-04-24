import React, { useState } from 'react';
import { View, Text, StyleSheet, Switch, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/contexts/ThemeContext';
import { Icon } from '@/components/icons';
import { useRouter } from 'expo-router';
import { Colors } from '@/theme';

export default function DriverSettings() {
  const router = useRouter();
  const { colors, isDark, setTheme } = useTheme();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Icon name="ArrowLeft" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.text }]}>Paramètres</Text>
        <View style={{ width: 44 }} />
      </View>

      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.row}>
          <Text style={[styles.label, { color: colors.text }]}>Mode sombre</Text>
          <Switch
            value={isDark}
            onValueChange={() => void setTheme(isDark ? 'light' : 'dark')}
            trackColor={{ false: colors.border, true: Colors.blue[500] }}
            thumbColor="#FFF"
          />
        </View>
        <View style={[styles.row, styles.border]}>
          <Text style={[styles.label, { color: colors.text }]}>Notifications</Text>
          <Switch
            value={notificationsEnabled}
            onValueChange={setNotificationsEnabled}
            trackColor={{ false: colors.border, true: Colors.blue[500] }}
            thumbColor="#FFF"
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  backBtn: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 18, fontWeight: '700' },
  card: { borderWidth: 1, borderRadius: 16, overflow: 'hidden' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16 },
  border: { borderTopWidth: 1, borderTopColor: 'rgba(0,0,0,0.05)' },
  label: { fontSize: 15, fontWeight: '600' },
});

