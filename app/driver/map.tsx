import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Navigation, Phone, MessageCircle } from 'lucide-react-native';
import { useTheme } from '@/contexts/ThemeContext';
import { Colors } from '@/theme';
import { useRouter } from 'expo-router';

export default function DriverMap() {
  const router = useRouter();
  const { colors } = useTheme();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.mapPlaceholder}>
        <TouchableOpacity
          style={[styles.backBtn, { backgroundColor: colors.card }]}
          onPress={() => router.back()}
        >
          <ArrowLeft size={24} color={colors.text} />
        </TouchableOpacity>
        
        <View style={styles.mapCenter}>
          <View style={[styles.mapPin, { backgroundColor: Colors.wine[500] }]}>
            <Navigation size={32} color="#FFFFFF" />
          </View>
          <Text style={[styles.mapText, { color: colors.text }]}>Carte en cours de chargement...</Text>
          <Text style={[styles.mapSubtext, { color: colors.textSecondary }]}>
            Intégration Google Maps à venir
          </Text>
        </View>
      </View>

      <View style={[styles.routePanel, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.routeInfo}>
          <Text style={[styles.routeTitle, { color: colors.text }]}>Chez Mama</Text>
          <Text style={[styles.routeAddress, { color: colors.textSecondary }]}>
            Rue des Jardins, Abidjan
          </Text>
          
          <View style={styles.routeMeta}>
            <View style={styles.metaItem}>
              <Text style={[styles.metaValue, { color: Colors.wine[500] }]}>2.5 km</Text>
              <Text style={[styles.metaLabel, { color: colors.textSecondary }]}>Distance</Text>
            </View>
            <View style={styles.metaDivider} />
            <View style={styles.metaItem}>
              <Text style={[styles.metaValue, { color: Colors.wine[500] }]}>8 min</Text>
              <Text style={[styles.metaLabel, { color: colors.textSecondary }]}>Temps estimé</Text>
            </View>
          </View>
        </View>

        <View style={styles.actionButtons}>
          <TouchableOpacity style={[styles.actionBtn, { backgroundColor: Colors.green[500] }]}>
            <Phone size={20} color="#FFFFFF" />
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionBtn, { backgroundColor: Colors.wine[500] }]}>
            <MessageCircle size={20} color="#FFFFFF" />
          </TouchableOpacity>
          <TouchableOpacity style={[styles.navigateBtn, { backgroundColor: Colors.yellow[500] }]}>
            <Navigation size={20} color={Colors.wine[500]} />
            <Text style={[styles.navigateText, { color: Colors.wine[500] }]}>Naviguer</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  mapPlaceholder: {
    flex: 1,
    backgroundColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backBtn: {
    position: 'absolute',
    top: 16,
    left: 16,
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mapCenter: {
    alignItems: 'center',
  },
  mapPin: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  mapText: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  mapSubtext: {
    fontSize: 14,
  },
  routePanel: {
    padding: 20,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
  },
  routeInfo: {
    marginBottom: 16,
  },
  routeTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  routeAddress: {
    fontSize: 14,
    marginBottom: 16,
  },
  routeMeta: {
    flexDirection: 'row',
    backgroundColor: 'rgba(0,0,0,0.03)',
    borderRadius: 12,
    padding: 12,
  },
  metaItem: {
    flex: 1,
    alignItems: 'center',
  },
  metaDivider: {
    width: 1,
    backgroundColor: 'rgba(0,0,0,0.1)',
  },
  metaValue: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 2,
  },
  metaLabel: {
    fontSize: 12,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  actionBtn: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  navigateBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    gap: 8,
  },
  navigateText: {
    fontSize: 16,
    fontWeight: '700',
  },
});
