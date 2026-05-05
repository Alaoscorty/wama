import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Image,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon, type IconName } from '@/components/icons';
import { useTheme } from '@/contexts/ThemeContext';
import { useAuth } from '@/contexts/AuthContext';
import { Colors } from '@/theme';
import { useRouter } from 'expo-router';
import { ordersApi, uploadProfilePhoto } from '@/services/api';
import { changeLanguage } from '@/translations/i18n';
import { useTranslation } from 'react-i18next';

const menuItems: { icon: IconName; label: string; route: string }[] = [
  { icon: 'User', label: 'Modifier le profil', route: '/customer/edit-profile' },
  { icon: 'MapPin', label: 'Mes adresses', route: '/customer/addresses' },
  { icon: 'CreditCard', label: 'Moyens de paiement', route: '/customer/payment-methods' },
  { icon: 'Bell', label: 'Notifications', route: '/customer/notifications' },
  { icon: 'Globe', label: 'Langue', route: '/customer/language' },
  { icon: 'HelpCircle', label: 'Aide & Support', route: '/customer/help' },
  { icon: 'FileText', label: 'Conditions d\'utilisation', route: '/customer/terms' },
];

export default function ProfileScreen() {
  const router = useRouter();
  const { colors, isDark, setTheme } = useTheme();
  const { user, logout, updateUser } = useAuth();
  const { i18n, t } = useTranslation();
  const [uploading, setUploading] = useState(false);
  const [ordersCount, setOrdersCount] = useState(0);
  const [avgRating, setAvgRating] = useState(0);
  const [loadingStats, setLoadingStats] = useState(true);

  const handleLogout = async () => {
    await logout();
    router.replace('/');
  };

  const toggleTheme = () => {
    void setTheme(isDark ? 'light' : 'dark');
  };

  useEffect(() => {
    if (!user?.id) return;
    const loadStats = async () => {
      try {
        const orders = await ordersApi.getByCustomer(user.id);
        setOrdersCount(orders.length);
        const ratings = orders.filter(o => o.rating).map(o => o.rating!.rating);
        setAvgRating(ratings.length > 0 ? ratings.reduce((a, b) => a + b, 0) / ratings.length : 0);
} catch {
        console.error('Erreur stats');
      }
      setLoadingStats(false);
    };
    loadStats();
  }, [user]);

  const handleUploadPhoto = async () => {
    if (uploading || !user) return;
    setUploading(true);
    try {
      const photoUrl = await uploadProfilePhoto(user.id);
      await updateUser({ photoUrl });
      Alert.alert('Succès', 'Photo mise à jour');
} catch {
      Alert.alert('Erreur', 'Échec upload');
    }
    setUploading(false);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={[styles.header, { backgroundColor: Colors.blue[500] }]}>
          <TouchableOpacity style={styles.avatarContainer} onPress={handleUploadPhoto} disabled={uploading}>
            <View style={styles.avatar}>
              {uploading ? (
                <ActivityIndicator size="small" color="#FFF" />
              ) : user?.photoUrl ? (
                <Image source={{ uri: user.photoUrl }} style={styles.avatarImage} />
              ) : (
                <Icon name="User" size={40} color={Colors.blue[500]} />
              )}
            </View>
          </TouchableOpacity>
          <Text style={styles.userName}>{user?.name || 'Utilisateur'}</Text>
          <Text style={styles.userEmail}>{user?.email || user?.phone}</Text>
        </View>

        <View style={styles.content}>
          <View style={[styles.statsContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
            {loadingStats ? (
              <ActivityIndicator size="small" color={Colors.blue[500]} />
            ) : (
              <>
                <View style={styles.stat}>
                  <Text style={[styles.statValue, { color: Colors.blue[500] }]}>{ordersCount}</Text>
                  <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Commandes</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.stat}>
                  <Text style={[styles.statValue, { color: Colors.blue[500] }]}>{avgRating.toFixed(1)}</Text>
                  <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Note moyenne</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.stat}>
                  <Text style={[styles.statValue, { color: Colors.blue[500] }]}>3</Text>
                  <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Adresses</Text>
                </View>
              </>
            )}
          </View>

          <View style={styles.menuSection}>
            <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Préférences</Text>
            
            <View style={[styles.menuCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.menuItem}>
                <View style={[styles.menuIcon, { backgroundColor: Colors.blue[100] }]}>
                  <Icon name="Moon" size={20} color={Colors.blue[500]} />
                </View>
                <Text style={[styles.menuLabel, { color: colors.text }]}>Mode sombre</Text>
                <Switch
                  value={isDark}
                  onValueChange={toggleTheme}
                  trackColor={{ false: colors.border, true: Colors.blue[500] }}
                  thumbColor="#FFFFFF"
                />
              </View>

              <View style={[styles.menuItem, styles.menuItemBorder]}>
                <View style={[styles.menuIcon, { backgroundColor: Colors.systemGray[100] }]}>
                  <Icon name="Globe" size={20} color={Colors.systemGray[500]} />
                </View>
                <Text style={[styles.menuLabel, { color: colors.text }]}>Langue</Text>
                <View style={styles.languageButtons}>
                  {(['fr', 'en', 'es'] as const).map((lang) => (
                    <TouchableOpacity
                      key={lang}
                      style={[
                        styles.langButton,
                        i18n.language === lang && { backgroundColor: Colors.blue[500] },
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
                  <View style={[styles.menuIcon, { backgroundColor: Colors.blue[100] }]}>
                    <Icon name={item.icon} size={20} color={Colors.blue[500]} />
                  </View>
                  <Text style={[styles.menuLabel, { color: colors.text }]}>{item.label}</Text>
                  <Icon name="ChevronRight" size={20} color={colors.textMuted} />
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <TouchableOpacity
            style={[styles.logoutButton, { borderColor: '#EF4444' }]}
            onPress={handleLogout}
          >
            <Icon name="LogOut" size={20} color="#EF4444" />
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
  avatarImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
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
