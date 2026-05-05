import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon } from '@/components/icons';
import { useTheme } from '@/contexts/ThemeContext';
import { Colors } from '@/theme';
import { useRouter } from 'expo-router';
import * as Location from 'expo-location';
import { useAuth } from '@/contexts/AuthContext';
import { driversService } from '@/services/drivers';
import { shopsService } from '@/services/shops';
import type { Store } from '@/types';

// Lazy-load react-native-maps only on native to avoid web crashes
// eslint-disable-next-line @typescript-eslint/no-require-imports
const MapViewModule = Platform.OS !== 'web' ? require('react-native-maps') : null;
const MapView = MapViewModule?.default ?? null;
const Marker = MapViewModule?.Marker ?? null;
const PROVIDER_GOOGLE = MapViewModule?.PROVIDER_GOOGLE ?? null;

export default function DriverMap() {
  const { colors } = useTheme();

  if (Platform.OS === 'web') {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.mapPlaceholder}>
          <View style={styles.mapCenter}>
            <Icon name="AlertCircle" size={48} color={Colors.blue[500]} />
            <Text style={[styles.mapText, { color: colors.text, marginTop: 16 }]}>
              Les cartes ne sont pas disponibles sur web
            </Text>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return <NativeDriverMap />;
}

function NativeDriverMap() {
  const router = useRouter();
  const { colors } = useTheme();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [coords, setCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const [shops, setShops] = useState<Store[]>([]);

  useEffect(() => {
    let shopsUnsub: (() => void) | undefined;
    let locSub: Location.LocationSubscription | null = null;

    (async () => {
      try {
        shopsUnsub = shopsService.subscribeOpenShops(setShops);

        const perm = await Location.requestForegroundPermissionsAsync();
        if (perm.status !== 'granted') {
          setLoading(false);
          return;
        }

        const current = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        const c = { latitude: current.coords.latitude, longitude: current.coords.longitude };
        setCoords(c);
        setLoading(false);

        if (user?.id) {
          void driversService.updateDriverLocation(user.id, {
            latitude: c.latitude,
            longitude: c.longitude,
            timestamp: Date.now(),
          });
        }

        locSub = await Location.watchPositionAsync(
          { accuracy: Location.Accuracy.Balanced, timeInterval: 5000, distanceInterval: 10 },
          (pos) => {
            const next = { latitude: pos.coords.latitude, longitude: pos.coords.longitude };
            setCoords(next);
            if (user?.id) {
              void driversService.updateDriverLocation(user.id, {
                latitude: next.latitude,
                longitude: next.longitude,
                timestamp: Date.now(),
              });
            }
          }
        );
      } catch (e) {
        console.warn('DriverMap init error:', e);
        setLoading(false);
      }
    })();

    return () => {
      shopsUnsub?.();
      locSub?.remove();
    };
  }, [user?.id]);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.mapPlaceholder}>
        <TouchableOpacity style={[styles.backBtn, { backgroundColor: colors.card }]} onPress={() => router.back()}>
          <Icon name="ArrowLeft" size={24} color={colors.text} />
        </TouchableOpacity>

        {loading ? (
          <View style={styles.mapCenter}>
            <ActivityIndicator color={Colors.blue[500]} />
            <Text style={[styles.mapText, { color: colors.text }]}>Chargement de la carte...</Text>
          </View>
        ) : coords && MapView ? (
          <MapView
            provider={PROVIDER_GOOGLE}
            style={StyleSheet.absoluteFillObject}
            initialRegion={{
              latitude: coords.latitude,
              longitude: coords.longitude,
              latitudeDelta: 0.02,
              longitudeDelta: 0.02,
            }}
            showsUserLocation
            followsUserLocation
          >
            <Marker
              coordinate={coords}
              title="Vous"
              description="Position actuelle"
              pinColor={Colors.blue[500]}
            />
            {shops
              .filter((s) => !!s.address?.latitude && !!s.address?.longitude)
              .map((s) => (
                <Marker
                  key={s.id}
                  coordinate={{ latitude: s.address.latitude, longitude: s.address.longitude }}
                  title={s.name}
                  description={s.address.street}
                  pinColor={Colors.green[500]}
                />
              ))}
          </MapView>
        ) : (
          <View style={styles.mapCenter}>
            <Text style={[styles.mapText, { color: colors.text }]}>Localisation indisponible</Text>
            <Text style={[styles.mapSubtext, { color: colors.textSecondary }]}>
              Autorisez l’accès à la localisation pour afficher la carte.
            </Text>
          </View>
        )}
      </View>

      <View style={[styles.routePanel, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.routeInfo}>
          <Text style={[styles.routeTitle, { color: colors.text }]}>Chez Mama</Text>
          <Text style={[styles.routeAddress, { color: colors.textSecondary }]}>
            Rue des Jardins, Abidjan
          </Text>
          
          <View style={styles.routeMeta}>
            <View style={styles.metaItem}>
              <Text style={[styles.metaValue, { color: Colors.blue[500] }]}>2.5 km</Text>
              <Text style={[styles.metaLabel, { color: colors.textSecondary }]}>Distance</Text>
            </View>
            <View style={styles.metaDivider} />
            <View style={styles.metaItem}>
              <Text style={[styles.metaValue, { color: Colors.blue[500] }]}>8 min</Text>
              <Text style={[styles.metaLabel, { color: colors.textSecondary }]}>Temps estimé</Text>
            </View>
          </View>
        </View>

        <View style={styles.actionButtons}>
          <TouchableOpacity style={[styles.actionBtn, { backgroundColor: Colors.green[500] }]}>
            <Icon name="Phone" size={20} color="#FFFFFF" />
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionBtn, { backgroundColor: Colors.blue[500] }]}>
            <Icon name="MessageCircle" size={20} color="#FFFFFF" />
          </TouchableOpacity>
          <TouchableOpacity style={[styles.navigateBtn, { backgroundColor: Colors.systemGray[500] }]}>
            <Icon name="Navigation" size={20} color={Colors.blue[500]} />
            <Text style={[styles.navigateText, { color: Colors.blue[500] }]}>Naviguer</Text>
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
