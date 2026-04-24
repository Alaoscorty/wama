import React, { useState } from 'react';
import {
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon } from '@/components/icons';
import { useTheme } from '@/contexts/ThemeContext';
import { storesService } from '@/services/stores';
import { ordersService } from '@/services/orders';
import { Colors } from '@/theme/colors';

export default function SeedData() {
  const { colors } = useTheme();
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState('');

  const seedStores = async () => {
    setLoading(true);
    setProgress('Création boutiques...');
    try {
      for (let i = 0; i < 10; i++) {
        await storesService.createStore({
          name: `Boutique Test ${i}`,
          description: 'Boutique de test',
          category: 'other' as const,
          ownerId: 'test-owner',
          address: { id: `addr_${i}`, street: 'Rue Test', city: 'Abidjan', latitude: 5.3600, longitude: -4.0083, label: 'Test', country: "Côte d'Ivoire" },
          rating: Math.random() * 5,
          reviewCount: Math.floor(Math.random() * 100),
          isOpen: true,
          openingHours: {},
          phone: '+22501010101',
          minOrderAmount: 5000,
          deliveryFee: 1000,
          deliveryTime: '30-45 min',
        });
        setProgress(`Boutique ${i + 1}/10`);
      }
      Alert.alert('Succès', '10 boutiques créées !');
    } catch (error) {
      Alert.alert('Erreur', 'Erreur création boutiques');
    } finally {
      setLoading(false);
    }
  };

  const seedOrders = async () => {
    setLoading(true);
    setProgress('Création commandes...');
    try {
      for (let i = 0; i < 50; i++) {
        await ordersService.createOrder(
          'test-customer',
          [{ id: `item_test`, product: { id: 'test', name: 'Produit test', price: 5000, storeId: 'test-store', description: 'Test product', category: 'other', isAvailable: true, isFeatured: false, rating: 4.5, reviewCount: 10 }, quantity: 1, selectedOptions: [] }],
          { id: 'addr_test', street: 'Rue test', city: 'Abidjan', latitude: 5.3600, longitude: -4.0083, label: 'Test', country: "Côte d'Ivoire" },
          'cash_on_delivery',
          'test-store'
        );
        setProgress(`Commande ${i + 1}/50`);
      }
      Alert.alert('Succès', '50 commandes créées !');
    } catch (error) {
      Alert.alert('Erreur', 'Erreur création commandes');
    } finally {
      setLoading(false);
    }
  };

  const seedData = async () => {
    await seedStores();
    await seedOrders();
    setProgress('Données seedées !');
  };

  return (
    <SafeAreaView style={[{ flex: 1, backgroundColor: colors.background }, styles.container]}>
      <ScrollView>
        <Text style={[styles.title, { color: colors.text }]}>Données de test</Text>
        <TouchableOpacity style={[styles.button, { backgroundColor: Colors.blue[500] }]} onPress={seedStores} disabled={loading}>
          {loading ? <ActivityIndicator color="#FFF" /> : <Icon name="Store" size={24} color="#FFF" />}
          <Text style={styles.buttonText}>Ajouter 10 boutiques</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.button, { backgroundColor: Colors.green[500] }]} onPress={seedOrders} disabled={loading}>
          {loading ? <ActivityIndicator color="#FFF" /> : <Icon name="ShoppingBag" size={24} color="#FFF" />}
          <Text style={styles.buttonText}>Ajouter 50 commandes</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.button, { backgroundColor: Colors.purple[500] }]} onPress={seedData} disabled={loading}>
          {loading ? <ActivityIndicator color="#FFF" /> : <Icon name="Database" size={24} color="#FFF" />}
          <Text style={styles.buttonText}>Seed complet</Text>
        </TouchableOpacity>
        {loading && <Text style={[styles.progress, { color: colors.text }]}>{progress}</Text>}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 24, textAlign: 'center' },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 12,
    marginBottom: 16,
    gap: 12,
  },
  buttonText: { color: '#FFF', fontSize: 16, fontWeight: '600', flex: 1 },
  progress: { textAlign: 'center', marginTop: 16 },
});

