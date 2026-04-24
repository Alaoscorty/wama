import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/contexts/ThemeContext';
import { Icon } from '@/components/icons';
import { useRouter } from 'expo-router';
import { changeLanguage } from '@/translations/i18n';
import { useTranslation } from 'react-i18next';
import { Colors } from '@/theme';

export default function CustomerLanguage() {
  const router = useRouter();
  const { colors } = useTheme();
  const { i18n } = useTranslation();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Icon name="ArrowLeft" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.text }]}>Langue</Text>
        <View style={{ width: 44 }} />
      </View>

      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        {(['fr', 'en', 'es'] as const).map((lang) => {
          const active = i18n.language === lang;
          return (
            <TouchableOpacity
              key={lang}
              style={[styles.row, active && { backgroundColor: `${Colors.blue[500]}10` }]}
              onPress={() => void changeLanguage(lang)}
            >
              <Text style={[styles.lang, { color: colors.text }]}>{lang.toUpperCase()}</Text>
              {active ? <Icon name="Check" size={20} color={Colors.blue[500]} /> : null}
            </TouchableOpacity>
          );
        })}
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
  lang: { fontSize: 15, fontWeight: '700' },
});

