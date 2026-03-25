import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  User,
  MapPin,
  CreditCard,
  Bell,
  Globe,
  Moon,
  HelpCircle,
  FileText,
  LogOut,
  ChevronRight,
} from 'lucide-react-native';
import { useTheme } from '@/contexts/ThemeContext';
import { useAuth } from '@/contexts/AuthContext';
import { Colors } from '@/theme';
import { useRouter } from 'expo-router';
import { changeLanguage } from '@/translations/i18n';
import { useTranslation } from 'react-i18next';

const menuItems = [
  { icon: User, label: 'Modifier le profil', route: '/customer/edit-profile' },
  { icon: MapPin, label: 'Mes adresses', route: '/customer/addresses' },
  { icon: CreditCard, label: 'Moyens de paiement', route: '/customer/payment-methods' },
  { icon: Bell, label: 'Notifications', route: '/customer/notifications' },
  { icon: Globe, label: 'Langue', route: '/customer/language' },
  { icon: HelpCircle, label: 'Aide & Support', route: '/customer/help' },
  { icon: FileText, label: 'Conditions d\'utilisation', route: '/customer/terms' },
];

export default function ProfileScreen() {
  const router = useRouter();
  const { colors, isDark, setTheme } = useTheme();
  const { user, logout } = useAuth();
  const { i18n, t } = useTranslation();

  const handleLogout = async () => {
    await logout();
    router.replace('/');
  };

  const toggleTheme = () => {
    void setTheme(isDark ? 'light' : 'dark');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={[styles.header, { backgroundColor: Colors.wine[500] }]}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <User size={40} color={Colors.wine[500]} />
            </View>
          </View>
          <Text style={styles.userName}>{user?.name || 'Utilisateur'}</Text>
          <Text style={styles.userEmail}>{user?.email || user?.phone}</Text>
        </View>

        <View style={styles.content}>
          <View style={[styles.statsContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.stat}>
              <Text style={[styles.statValue, { color: Colors.wine[500] }]}>12</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Commandes</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.stat}>
              <Text style={[styles.statValue, { color: Colors.wine[500] }]}>4.8</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Note moyenne</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.stat}>
              <Text style={[styles.statValue, { color: Colors.wine[500] }]}>3</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Adresses</Text>
            </View>
          </View>

          <View style={styles.menuSection}>
            <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Préférences</Text>
            
            <View style={[styles.menuCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.menuItem}>
                <View style={[styles.menuIcon, { backgroundColor: Colors.wine[100] }]}>
                  <Moon size={20} color={Colors.wine[500]} />
                </View>
                <Text style={[styles.menuLabel, { color: colors.text }]}>Mode sombre</Text>
                <Switch
                  value={isDark}
                  onValueChange={toggleTheme}
                  trackColor={{ false: colors.border, true: Colors.wine[500] }}
                  thumbColor="#FFFFFF"
                />
              </View>

              <View style={[styles.menuItem, styles.menuItemBorder]}>
                <View style={[styles.menuIcon, { backgroundColor: Colors.yellow[100] }]}>
                  <Globe size={20} color={Colors.yellow[500]} />
                </View>
                <Text style={[styles.menuLabel, { color: colors.text }]}>Langue</Text>
                <View style={styles.languageButtons}>
                  {(['fr', 'en', 'es'] as const).map((lang) => (
                    <TouchableOpacity
                      key={lang}
                      style={[
                        styles.langButton,
                        i18n.language === lang && { backgroundColor: Colors.wine[500] },
                      ]}
                      onPress={() => void changeLanguage(lang)}
                    >
                      <Text
                        style={[
                          styles.langButtonText,
                          i18n.language === lang && { color: '#FFFFFF' },
                          { color: colors.text },
                        ]}
                      >
                        {lang.toUpperCase()}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </View>
          </View>

          <View style={styles.menuSection}>
            <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Compte</Text>
            
            <View style={[styles.menuCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              {menuItems.map((item, index) => (
                <TouchableOpacity
                  key={item.label}
                  style={[
                    styles.menuItem,
                    index > 0 && styles.menuItemBorder,
                  ]}
                  onPress={() => router.push(item.route as import('expo-router').RelativePathString)}
                >
                  <View style={[styles.menuIcon, { backgroundColor: Colors.wine[100] }]}>
                    <item.icon size={20} color={Colors.wine[500]} />
                  </View>
                  <Text style={[styles.menuLabel, { color: colors.text }]}>{item.label}</Text>
                  <ChevronRight size={20} color={colors.textMuted} />
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <TouchableOpacity
            style={[styles.logoutButton, { borderColor: '#EF4444' }]}
            onPress={handleLogout}
          >
            <LogOut size={20} color="#EF4444" />
            <Text style={styles.logoutText}>{t('auth.logout')}</Text>
          </TouchableOpacity>

          <Text style={[styles.version, { color: colors.textMuted }]}>
            Version 1.0.0
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    alignItems: 'center',
    paddingVertical: 32,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  avatarContainer: {
    marginBottom: 16,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  userName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
  },
  content: {
    padding: 16,
  },
  statsContainer: {
    flexDirection: 'row',
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 24,
  },
  stat: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    width: 1,
    backgroundColor: 'rgba(0,0,0,0.1)',
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
  },
  menuSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 12,
    marginLeft: 4,
  },
  menuCard: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  menuItemBorder: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
  },
  menuIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  menuLabel: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
  },
  languageButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  langButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  langButtonText: {
    fontSize: 12,
    fontWeight: '600',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 1,
    gap: 8,
    marginBottom: 16,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#EF4444',
  },
  version: {
    textAlign: 'center',
    fontSize: 12,
  },
});
