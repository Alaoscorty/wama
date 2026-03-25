import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ShoppingBag,
  Truck,
  Store,
  Zap,
  MapPin,
  Shield,
  MessageCircle,
  ChevronRight,
  Star,
} from 'lucide-react-native';
import { useTheme } from '@/contexts/ThemeContext';
import { Colors } from '@/theme';
import { useTranslation } from 'react-i18next';
import { StatusBar } from 'expo-status-bar';

export default function LandingPage() {
  const router = useRouter();
  const { colors } = useTheme();
  const { t } = useTranslation();

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, slideAnim, scaleAnim]);

  const features = [
    {
      icon: Zap,
      title: t('landing.feature1Title'),
      description: t('landing.feature1Desc'),
      color: Colors.yellow[500],
    },
    {
      icon: MapPin,
      title: t('landing.feature2Title'),
      description: t('landing.feature2Desc'),
      color: Colors.wine[500],
    },
    {
      icon: Shield,
      title: t('landing.feature3Title'),
      description: t('landing.feature3Desc'),
      color: Colors.green[500],
    },
    {
      icon: MessageCircle,
      title: t('landing.feature4Title'),
      description: t('landing.feature4Desc'),
      color: Colors.yellow[500],
    },
  ];

  const stats = [
    { value: '50K+', label: 'Utilisateurs' },
    { value: '10K+', label: 'Commerçants' },
    { value: '5K+', label: 'Livreurs' },
    { value: '1M+', label: 'Livraisons' },
  ];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style="light" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.heroSection}>
          <Animated.View
            style={[
              styles.heroContent,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              },
            ]}
          >
            <View style={styles.logoContainer}>
              <View style={styles.logoCircle}>
                <ShoppingBag size={40} color="#FFFFFF" />
              </View>
              <Text style={styles.appName}>WAMA</Text>
            </View>

            <Text style={styles.heroTitle}>{t('landing.heroTitle')}</Text>
            <Text style={styles.heroSubtitle}>{t('landing.heroSubtitle')}</Text>
          </Animated.View>

          <Animated.View
            style={[
              styles.ctaContainer,
              {
                opacity: fadeAnim,
                transform: [{ scale: scaleAnim }],
              },
            ]}
          >
            <TouchableOpacity
              style={styles.primaryButton}
              onPress={() => router.push('/auth/login')}
              activeOpacity={0.8}
            >
              <ShoppingBag size={20} color={Colors.wine[500]} />
              <Text style={styles.primaryButtonText}>{t('landing.customerCTA')}</Text>
              <ChevronRight size={20} color={Colors.wine[500]} />
            </TouchableOpacity>

            <View style={styles.secondaryButtons}>
              <TouchableOpacity
                style={styles.secondaryButton}
                onPress={() => router.push('/auth/login')}
                activeOpacity={0.8}
              >
                <Store size={18} color={Colors.yellow[500]} />
                <Text style={styles.secondaryButtonText}>{t('landing.merchantCTA')}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.secondaryButton}
                onPress={() => router.push('/auth/login')}
                activeOpacity={0.8}
              >
                <Truck size={18} color={Colors.green[500]} />
                <Text style={styles.secondaryButtonText}>{t('landing.driverCTA')}</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </View>

        <View style={[styles.featuresSection, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            {t('landing.featuresTitle')}
          </Text>

          <View style={styles.featuresGrid}>
            {features.map((feature, index) => (
              <Animated.View
                key={index}
                style={[
                  styles.featureCard,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                    opacity: fadeAnim,
                    transform: [
                      {
                        translateY: slideAnim.interpolate({
                          inputRange: [0, 50],
                          outputRange: [0, 30 + index * 10],
                        }),
                      },
                    ],
                  },
                ]}
              >
                <View style={[styles.featureIcon, { backgroundColor: `${feature.color}20` }]}>
                  <feature.icon size={24} color={feature.color} />
                </View>
                <Text style={[styles.featureTitle, { color: colors.text }]}>
                  {feature.title}
                </Text>
                <Text style={[styles.featureDescription, { color: colors.textSecondary }]}>
                  {feature.description}
                </Text>
              </Animated.View>
            ))}
          </View>
        </View>

        <View style={[styles.statsSection, { backgroundColor: Colors.wine[500] }]}>
          <View style={styles.statsGrid}>
            {stats.map((stat, index) => (
              <View key={index} style={styles.statItem}>
                <Text style={styles.statValue}>{stat.value}</Text>
                <Text style={styles.statLabel}>{stat.label}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={[styles.reviewsSection, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Ils nous font confiance
          </Text>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.reviewsScroll}
          >
            {[1, 2, 3].map((review) => (
              <View
                key={review}
                style={[styles.reviewCard, { backgroundColor: colors.card, borderColor: colors.border }]}
              >
                <View style={styles.reviewStars}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star key={star} size={14} fill={Colors.yellow[500]} color={Colors.yellow[500]} />
                  ))}
                </View>
                <Text style={[styles.reviewText, { color: colors.textSecondary }]}>
                  &quot;Service impeccable ! La livraison était rapide et le livreur très professionnel.&quot;
                </Text>
                <Text style={[styles.reviewAuthor, { color: colors.text }]}>
                  - Marie K.
                </Text>
              </View>
            ))}
          </ScrollView>
        </View>

        <View style={[styles.footerSection, { backgroundColor: Colors.wine[900] }]}>
          <Text style={styles.footerTitle}>Prêt à commencer ?</Text>
          <Text style={styles.footerSubtitle}>
            Rejoignez la communauté Wassa Wassa dès maintenant
          </Text>

          <TouchableOpacity
            style={styles.footerButton}
            onPress={() => router.push('/auth/login')}
            activeOpacity={0.8}
          >
            <Text style={styles.footerButtonText}>Créer un compte gratuit</Text>
          </TouchableOpacity>

          <Text style={styles.footerCopyright}>© 2025 Wassa Wassa. Tous droits réservés.</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  heroSection: {
    padding: 24,
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    backgroundColor: Colors.wine[500],
  },
  heroContent: {
    alignItems: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  logoCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.yellow[500],
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  appName: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  heroTitle: {
    fontSize: 36,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 44,
  },
  heroSubtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
    lineHeight: 24,
    maxWidth: 320,
  },
  ctaContainer: {
    marginTop: 32,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.yellow[500],
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 16,
    gap: 8,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.wine[500],
  },
  secondaryButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
  },
  secondaryButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    gap: 8,
  },
  secondaryButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  featuresSection: {
    padding: 24,
    paddingVertical: 40,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 24,
    textAlign: 'center',
  },
  featuresGrid: {
    gap: 16,
  },
  featureCard: {
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  featureIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  featureDescription: {
    fontSize: 14,
    lineHeight: 20,
  },
  statsSection: {
    paddingVertical: 32,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 16,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.yellow[500],
  },
  statLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 4,
  },
  reviewsSection: {
    padding: 24,
    paddingVertical: 40,
  },
  reviewsScroll: {
    paddingRight: 24,
    gap: 16,
  },
  reviewCard: {
    width: 280,
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    marginRight: 16,
  },
  reviewStars: {
    flexDirection: 'row',
    gap: 4,
    marginBottom: 12,
  },
  reviewText: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  reviewAuthor: {
    fontSize: 13,
    fontWeight: '600',
  },
  footerSection: {
    padding: 32,
    alignItems: 'center',
  },
  footerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 8,
    textAlign: 'center',
  },
  footerSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
    textAlign: 'center',
    marginBottom: 24,
  },
  footerButton: {
    backgroundColor: Colors.yellow[500],
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    marginBottom: 24,
  },
  footerButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.wine[500],
  },
  footerCopyright: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.5)',
  },
});
