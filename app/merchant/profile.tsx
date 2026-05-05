import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  TextInput,
  Image,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon } from '@/components/icons';
import { useTheme } from '@/contexts/ThemeContext';
import { useAuth } from '@/contexts/AuthContext';
import { Colors } from '@/theme';
import { useRouter } from 'expo-router';
import { storesApi, ordersApi } from '@/services/api';
import { uploadProfilePhoto } from '@/services/upload';
import { db } from '@/services/firebase';
import { doc, onSnapshot } from 'firebase/firestore';
import type { OpeningHours } from '@/types';

export default function MerchantProfile() {
  const router = useRouter();
  const { colors } = useTheme();
  const { user, logout, updateUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(user?.name || '');
  const [editPhone, setEditPhone] = useState(user?.phone || '');
  const [store, setStore] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isOpen, setIsOpen] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [ordersCount, setOrdersCount] = useState(0);

  // Load store data real-time
  useEffect(() => {
    if (!user?.id) return;

    const storeId = user.storeId || user.id; // fallback to user id if no store
    const unsubscribe = onSnapshot(doc(db!, 'shops', storeId), (docSnap) => {
      setLoading(false);
      if (docSnap.exists()) {
        const data = docSnap.data();
        setStore(data);
        setIsOpen(data?.isOpen ?? true);
      }
    });
    return unsubscribe;
  }, [user]);

  // Load orders count
  useEffect(() => {
    if (!user) return;
    const loadOrders = async () => {
      try {
        const storeOrders = await ordersApi.getByStore(user.storeId || user.id);
        setOrdersCount(storeOrders.length);
      } catch {
        console.error('Erreur chargement commandes');
      }
    };
    loadOrders();
  }, [user]);

  const handleUploadPhoto = async () => {
    if (uploading || !user) return;
    setUploading(true);
    try {
      const photoUrl = await uploadProfilePhoto(user.id);
      await updateUser({ photoUrl });
      Alert.alert('Succès', 'Photo mise à jour');
    } catch {
      Alert.alert('Erreur', 'Échec upload photo');
    }
    setUploading(false);
  };

  const handleToggleOpen = async () => {
    if (!store || loading) return;
    try {
      await storesApi.update(store.id, { isOpen: !isOpen });
    } catch {
      Alert.alert('Erreur', 'Impossible de changer statut boutique');
    }
  };

  const handleLogout = async () => {
    await logout();
    router.replace('/');
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={Colors.blue[500]} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={[styles.header, { backgroundColor: Colors.blue[500] }]}>
          <TouchableOpacity style={styles.storeAvatar} onPress={handleUploadPhoto} disabled={uploading}>
            {uploading ? (
              <ActivityIndicator size="small" color="#FFF" />
            ) : store?.logoUrl || user?.photoUrl ? (
              <Image source={{ uri: store?.logoUrl || user?.photoUrl }} style={styles.storeAvatarImage} />
            ) : (
              <Icon name="Store" size={40} color={Colors.blue[500]} />
            )}
          </TouchableOpacity>
          <Text style={styles.storeName}>{store?.name || user?.name || 'Marchand'}</Text>
          <Text style={styles.storeType}>{store?.category || user?.role}</Text>
        </View>

        <View style={styles.content}>
          <View style={[styles.statusCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.statusLabel, { color: colors.text }]}>Boutique ouverte</Text>
            <Switch
              value={isOpen}
              onValueChange={handleToggleOpen}
              trackColor={{ false: colors.border, true: Colors.green[500] }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.infoItem}>
              <Icon name="MapPin" size={20} color={Colors.blue[500]} />
              <Text style={[styles.infoText, { color: colors.text }]}>
                {store?.address?.street || user?.address?.street || 'Non défini'}, {store?.address?.city || 'Abidjan'}
              </Text>
            </View>
            <View style={styles.infoItem}>
              <Icon name="Phone" size={20} color={Colors.blue[500]} />
              <Text style={[styles.infoText, { color: colors.text }]}>
                {store?.phone || user?.phone || 'Non défini'}
              </Text>
            </View>
            <View style={styles.infoItem}>
              <Icon name="Mail" size={20} color={Colors.blue[500]} />
              <Text style={[styles.infoText, { color: colors.text }]}>
                {user?.email || 'Non défini'}
              </Text>
            </View>
            <View style={styles.infoItem}>
              <Icon name="Clock" size={20} color={Colors.blue[500]} />
              <Text style={[styles.infoText, { color: colors.text }]}>
                {store?.openingHours
                  ? (() => {
                      const hours = Object.entries(store.openingHours as OpeningHours)[0]?.[1];
                      return hours ? `${hours.open} - ${hours.close}` : 'Horaires non définis';
                    })()
                  : 'Horaires non définis'}
              </Text>
            </View>
            <View style={styles.infoItem}>
              <Icon name="Package" size={20} color={Colors.green[500]} />
              <Text style={[styles.infoText, { color: colors.text }]}>{ordersCount} commandes</Text>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.editButton, { backgroundColor: Colors.blue[500] }]}
            onPress={() => setIsEditing(!isEditing)}
          >
            <Icon name="Edit2" size={18} color="#FFFFFF" />
            <Text style={styles.editButtonText}>{isEditing ? 'Annuler' : 'Modifier profil'}</Text>
          </TouchableOpacity>

          {isEditing && (
            <View style={[styles.editForm, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: colors.text }]}>Nom</Text>
                <TextInput
                  style={[styles.input, { color: colors.text, borderColor: colors.border }]}
                  value={editName}
                  onChangeText={setEditName}
                  placeholder="Nom complet"
                />
              </View>
              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: colors.text }]}>Téléphone</Text>
                <TextInput
                  style={[styles.input, { color: colors.text, borderColor: colors.border }]}
                  value={editPhone}
                  onChangeText={setEditPhone}
                  keyboardType="phone-pad"
                  placeholder="Téléphone"
                />
              </View>
              <TouchableOpacity
                style={[styles.saveButton, { backgroundColor: Colors.green[500] }]}
                onPress={async () => {
                  if (editName && editPhone) {
                    await updateUser({ name: editName, phone: editPhone });
                    setIsEditing(false);
                  }
                }}
              >
                <Text style={styles.saveButtonText}>Sauvegarder</Text>
              </TouchableOpacity>
            </View>
          )}

          <TouchableOpacity
            style={[styles.logoutButton, { borderColor: '#EF4444' }]}
            onPress={handleLogout}
          >
            <Icon name="LogOut" size={20} color="#EF4444" />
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
  storeAvatarImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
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
    marginBottom: 56,
  },
  logoutText: {
    color: '#EF4444',
    fontSize: 16,
    fontWeight: '600',
  },
  editForm: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
  },
  saveButton: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
