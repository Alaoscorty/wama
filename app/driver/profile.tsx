import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon } from '@/components/icons';
import { useTheme } from '@/contexts/ThemeContext';
import { useAuth } from '@/contexts/AuthContext';
import { Colors } from '@/theme';
import { useRouter } from 'expo-router';

const menuItems = [
  { iconName: 'Circle' as const, label: 'Paramètres', route: '/driver/settings' as const },
  { iconName: 'Info' as const, label: 'Aide & Support', route: '/driver/help' as const },
];

const stats = [
  { label: 'Livraisons', value: '156', iconName: 'Package' as const },
  { label: 'Note', value: '4.9', iconName: 'Star' as const },
  { label: 'Heures', value: '320h', iconName: 'Clock' as const },
];

export default function DriverProfile() {
  const router = useRouter();
  const { colors } = useTheme();
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    router.replace('/');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={[styles.header, { backgroundColor: Colors.blue[500] }]}>
        <View style={styles.avatar}>
            <Icon name="User" size={40} color={Colors.blue[500]} />
          </View>
          <Text style={styles.name}>{user?.name || 'Livreur'}</Text>
          <Text style={styles.email}>{user?.email || user?.phone}</Text>
          
          <View style={styles.badge}>
            <Icon name="Award" size={16} color={Colors.systemGray[500]} />
            <Text style={styles.badgeText}>Livreur Pro</Text>
          </View>
        </View>

        <View style={styles.content}>
          <View style={styles.statsRow}>
            {stats.map((stat, index) => (
                <View
                  key={index}
                  style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                >
                  <View style={[styles.statIcon, { backgroundColor: Colors.blue[100] }]}>
                    <Icon name={stat.iconName} size={20} color={Colors.blue[500]} />
                  </View>
                  <Text style={[styles.statValue, { color: colors.text }]}>{stat.value}</Text>
                  <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{stat.label}</Text>
                </View>
              ))}
          </View>

          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Compte</Text>
            
            <View style={[styles.menuCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              {menuItems.map((item, index) => (
              <TouchableOpacity
                  key={item.label}
                  style={[
                    styles.menuItem,
                    index > 0 && styles.menuItemBorder,
                  ]}
                  onPress={() => {
                    router.push(item.route as any);
                  }}
                >
                  <View style={[styles.menuIcon, { backgroundColor: Colors.blue[100] }]}>
                    <Icon name={item.iconName} size={20} color={Colors.blue[500]} />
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
            <Text style={styles.logoutText}>Déconnexion</Text>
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
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  name: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  email: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 12,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  content: {
    padding: 16,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
  },
  statIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 12,
  },
  section: {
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
