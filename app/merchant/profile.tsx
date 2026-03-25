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
  Store,
  MapPin,
  Clock,
  Phone,
  Mail,
  Edit2,
  LogOut,
} from 'lucide-react-native';
import { useTheme } from '@/contexts/ThemeContext';
import { useAuth } from '@/contexts/AuthContext';
import { Colors } from '@/theme';
import { useRouter } from 'expo-router';

export default function MerchantProfile() {
  const router = useRouter();
  const { colors } = useTheme();
  const { logout } = useAuth();
  const [isOpen, setIsOpen] = React.useState(true);

  const handleLogout = async () => {
    await logout();
    router.replace('/');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={[styles.header, { backgroundColor: Colors.wine[500] }]}>
          <View style={styles.storeAvatar}>
            <Store size={40} color={Colors.wine[500]} />
          </View>
          <Text style={styles.storeName}>Chez Mama</Text>
          <Text style={styles.storeType}>Restaurant</Text>
        </View>

        <View style={styles.content}>
          <View style={[styles.statusCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.statusLabel, { color: colors.text }]}>Boutique ouverte</Text>
            <Switch
              value={isOpen}
              onValueChange={setIsOpen}
              trackColor={{ false: colors.border, true: Colors.green[500] }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.infoItem}>
              <MapPin size={20} color={Colors.wine[500]} />
              <Text style={[styles.infoText, { color: colors.text }]}>
                Rue des Jardins, Abidjan
              </Text>
            </View>
            <View style={styles.infoItem}>
              <Phone size={20} color={Colors.wine[500]} />
              <Text style={[styles.infoText, { color: colors.text }]}>
                +225 01 23 45 67 89
              </Text>
            </View>
            <View style={styles.infoItem}>
              <Mail size={20} color={Colors.wine[500]} />
              <Text style={[styles.infoText, { color: colors.text }]}>
                contact@chezmama.com
              </Text>
            </View>
            <View style={styles.infoItem}>
              <Clock size={20} color={Colors.wine[500]} />
              <Text style={[styles.infoText, { color: colors.text }]}>
                08:00 - 22:00
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.editButton, { backgroundColor: Colors.wine[500] }]}
            onPress={() => router.push('/merchant/edit-store')}
          >
            <Edit2 size={18} color="#FFFFFF" />
            <Text style={styles.editButtonText}>Modifier la boutique</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.logoutButton, { borderColor: '#EF4444' }]}
            onPress={handleLogout}
          >
            <LogOut size={20} color="#EF4444" />
            <Text style={styles.logoutText}>Déconnexion</Text>
          </TouchableOpacity>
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
  storeAvatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  storeName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  storeType: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
  },
  content: {
    padding: 16,
  },
  statusCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 16,
  },
  statusLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  infoCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
  },
  infoText: {
    fontSize: 15,
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
    marginBottom: 16,
  },
  editButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 1,
    gap: 8,
  },
  logoutText: {
    color: '#EF4444',
    fontSize: 16,
    fontWeight: '600',
  },
});
