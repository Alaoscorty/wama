import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Switch,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon } from '@/components/icons';
import { useTheme } from '@/contexts/ThemeContext';
import { Colors } from '@/theme';
import { useRouter } from 'expo-router';
import { storesService } from '@/services/stores';
import { useAuth } from '@/contexts/AuthContext';
import type { Store, OpeningHours } from '@/types';

const days = [
  { key: 'monday', label: 'Lundi' },
  { key: 'tuesday', label: 'Mardi' },
  { key: 'wednesday', label: 'Mercredi' },
  { key: 'thursday', label: 'Jeudi' },
  { key: 'friday', label: 'Vendredi' },
  { key: 'saturday', label: 'Samedi' },
  { key: 'sunday', label: 'Dimanche' },
];

export default function EditStoreScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { user } = useAuth();
  const [store, setStore] = useState<Store | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      loadStore();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const loadStore = async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      const data = await storesService.getStoreByOwner(user.id);
      setStore(data ?? null);
    } catch (error) {
      console.error('Load store error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateOpeningHours = (day: string, field: 'open' | 'close', value: string) => {
    if (!store) return;
    const currentHours = store.openingHours[day] || { open: '09:00', close: '18:00' };
    const newHours: OpeningHours = {
      ...store.openingHours,
      [day]: { ...currentHours, [field]: value },
    };
    setStore({ ...store, openingHours: newHours });
  };

  const handleToggleDay = (day: string, isOpen: boolean) => {
    if (!store) return;
    const newHours: OpeningHours = {
      ...store.openingHours,
      [day]: isOpen ? { open: '09:00', close: '18:00' } : null,
    };
    setStore({ ...store, openingHours: newHours });
  };

  const handleSave = async () => {
    if (!store || !store.id) {
      Alert.alert('Erreur', 'ID boutique manquant');
      return;
    }
    setIsSubmitting(true);
    try {
      await storesService.updateStore(store.id, store);
      Alert.alert('Succès', 'Boutique mise à jour avec succès', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (error) {
      console.error('Update store error:', error);
      Alert.alert('Erreur', 'Impossible de mettre à jour la boutique');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading || !store) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.loadingContainer}>
          <Text style={{ color: colors.text }}>Chargement...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Icon name="ArrowLeft" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          Modifier la boutique
        </Text>
        <TouchableOpacity
          style={styles.saveButton}
          onPress={handleSave}
          disabled={isSubmitting}
        >
          <Icon name="Check" size={24} color={Colors.blue[500]} />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <TouchableOpacity style={styles.bannerUpload}>
          <View
            style={[
              styles.bannerBox,
              { backgroundColor: Colors.blue[100], borderColor: Colors.blue[500] },
            ]}
          >
            <Icon name="Camera" size={32} color={Colors.blue[500]} />
            <Text style={[styles.bannerText, { color: Colors.blue[500] }]}>
              Modifier la bannière
            </Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity style={styles.logoUpload}>
          <View
            style={[
              styles.logoBox,
              { backgroundColor: Colors.blue[100], borderColor: Colors.blue[500] },
            ]}
          >
            <Icon name="Camera" size={24} color={Colors.blue[500]} />
          </View>
        </TouchableOpacity>

        <View style={styles.section}>
          <Text style={[styles.label, { color: colors.text }]}>
            Nom de la boutique
          </Text>
          <TextInput
            style={[
              styles.input,
              { backgroundColor: colors.input, borderColor: colors.border, color: colors.text },
            ]}
            value={store.name}
            onChangeText={(text) => setStore({ ...store, name: text })}
          />
        </View>

        <View style={styles.section}>
          <Text style={[styles.label, { color: colors.text }]}>
            Description
          </Text>
          <TextInput
            style={[
              styles.textArea,
              { backgroundColor: colors.input, borderColor: colors.border, color: colors.text },
            ]}
            value={store.description}
            onChangeText={(text) => setStore({ ...store, description: text })}
            multiline
            numberOfLines={3}
          />
        </View>

        <View style={styles.row}>
          <View style={[styles.section, { flex: 1 }]}>
            <Text style={[styles.label, { color: colors.text }]}>
              Téléphone
            </Text>
            <View style={[styles.inputWithIcon, { backgroundColor: colors.input, borderColor: colors.border }]}>
              <Icon name="Phone" size={18} color={colors.textMuted} />
              <TextInput
                style={[styles.iconInput, { color: colors.text }]}
                value={store.phone}
                onChangeText={(text) => setStore({ ...store, phone: text })}
                keyboardType="phone-pad"
              />
            </View>
          </View>
          <View style={[styles.section, { flex: 1 }]}>
            <Text style={[styles.label, { color: colors.text }]}>
              Email
            </Text>
            <TextInput
              style={[
                styles.input,
                { backgroundColor: colors.input, borderColor: colors.border, color: colors.text },
              ]}
              value={store.email || ''}
              onChangeText={(text) => setStore({ ...store, email: text })}
              keyboardType="email-address"
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.label, { color: colors.text }]}>
            Adresse
          </Text>
          <View style={[styles.inputWithIcon, { backgroundColor: colors.input, borderColor: colors.border }]}>
            <Icon name="MapPin" size={18} color={colors.textMuted} />
            <TextInput
              style={[styles.iconInput, { color: colors.text }]}
              value={store.address.street}
              onChangeText={(text) =>
                setStore({
                  ...store,
                  address: { ...store.address, street: text },
                })
              }
            />
          </View>
        </View>

        <View style={styles.row}>
          <View style={[styles.section, { flex: 1 }]}>
            <Text style={[styles.label, { color: colors.text }]}>
              Commande min. (FCFA)
            </Text>
            <TextInput
              style={[
                styles.input,
                { backgroundColor: colors.input, borderColor: colors.border, color: colors.text },
              ]}
              value={store.minOrderAmount.toString()}
              onChangeText={(text) =>
                setStore({
                  ...store,
                  minOrderAmount: parseInt(text) || 0,
                })
              }
              keyboardType="numeric"
            />
          </View>
          <View style={[styles.section, { flex: 1 }]}>
            <Text style={[styles.label, { color: colors.text }]}>
              Frais livraison (FCFA)
            </Text>
            <TextInput
              style={[
                styles.input,
                { backgroundColor: colors.input, borderColor: colors.border, color: colors.text },
              ]}
              value={store.deliveryFee.toString()}
              onChangeText={(text) =>
                setStore({
                  ...store,
                  deliveryFee: parseInt(text) || 0,
                })
              }
              keyboardType="numeric"
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.label, { color: colors.text }]}>
            Temps de livraison estimé
          </Text>
          <View style={[styles.inputWithIcon, { backgroundColor: colors.input, borderColor: colors.border }]}>
            <Icon name="Clock" size={18} color={colors.textMuted} />
            <TextInput
              style={[styles.iconInput, { color: colors.text }]}
              value={store.deliveryTime}
              onChangeText={(text) => setStore({ ...store, deliveryTime: text })}
              placeholder="Ex: 30-45 min"
              placeholderTextColor={colors.textMuted}
            />
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.switchRow}>
            <Text style={[styles.label, { color: colors.text }]}>
              Boutique ouverte
            </Text>
            <Switch
              value={store.isOpen}
              onValueChange={(value) => setStore({ ...store, isOpen: value })}
              trackColor={{ false: colors.border, true: Colors.green[500] }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.label, { color: colors.text, marginBottom: 16 }]}>
            Horaires d/ouverture
          </Text>
          {days.map((day) => {
            const hours = store.openingHours[day.key];
            const isOpen = hours !== null && hours !== undefined;
            return (
              <View key={day.key} style={styles.dayRow}>
                <View style={styles.dayHeader}>
                  <Text style={[styles.dayLabel, { color: colors.text }]}>
                    {day.label}
                  </Text>
                  <Switch
                    value={isOpen}
                    onValueChange={(value) => handleToggleDay(day.key, value)}
                    trackColor={{ false: colors.border, true: Colors.blue[500] }}
                    thumbColor="#FFFFFF"
                  />
                </View>
                {isOpen && (
                  <View style={styles.hoursRow}>
                    <TextInput
                      style={[
                        styles.hourInput,
                        { backgroundColor: colors.input, borderColor: colors.border, color: colors.text },
                      ]}
                      value={hours?.open || '09:00'}
                      onChangeText={(text) =>
                        handleUpdateOpeningHours(day.key, 'open', text)
                      }
                      placeholder="09:00"
                    />
                    <Text style={[styles.hourSeparator, { color: colors.textMuted }]}>
                      à
                    </Text>
                    <TextInput
                      style={[
                        styles.hourInput,
                        { backgroundColor: colors.input, borderColor: colors.border, color: colors.text },
                      ]}
                      value={hours?.close || '18:00'}
                      onChangeText={(text) =>
                        handleUpdateOpeningHours(day.key, 'close', text)
                      }
                      placeholder="18:00"
                    />
                  </View>
                )}
              </View>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  saveButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    padding: 16,
  },
  bannerUpload: {
    marginBottom: 16,
  },
  bannerBox: {
    height: 120,
    borderRadius: 16,
    borderWidth: 2,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bannerText: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 8,
  },
  logoUpload: {
    alignSelf: 'center',
    marginBottom: 24,
    marginTop: -40,
  },
  logoBox: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3,
    borderColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  section: {
    marginBottom: 20,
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
    fontSize: 15,
  },
  textArea: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    fontSize: 15,
    textAlignVertical: 'top',
    minHeight: 80,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  inputWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    gap: 12,
  },
  iconInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 15,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dayRow: {
    marginBottom: 16,
  },
  dayHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  dayLabel: {
    fontSize: 15,
    fontWeight: '500',
  },
  hoursRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  hourInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    textAlign: 'center',
  },
  hourSeparator: {
    fontSize: 14,
  },
});
