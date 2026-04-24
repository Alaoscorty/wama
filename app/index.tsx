import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
  Platform,
  Image,
  ImageBackground,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon } from '@/components/icons';
import { useTheme } from '@/contexts/ThemeContext';
import { Colors } from '@/theme';
import { useTranslation } from 'react-i18next';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Redirect } from 'expo-router';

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
  }, []);

  const steps = [
    {
      icon: 'ShoppingBag' as const,
      title: 'Commandez facilement',
      description: 'Parcourez les boutiques et ajoutez vos produits en quelques secondes.',
    },
    {
      icon: 'Edit' as const,
      title: 'Faites une demande',
      description: 'Décrivez ce dont vous avez besoin, même si le produit n’existe pas.',
    },
    {
      icon: 'Truck' as const,
      title: 'Suivez la livraison',
      description: 'Un livreur accepte et vous suivez en temps réel sur la carte.',
    },
    {
      icon: 'Check' as const,
      title: 'Recevez et payez',
      description: 'Paiement simple avec Mobile Money ou à la livraison.',
    },
  ];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style="light" />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

        {/* HERO AVEC IMAGE */}
        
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
            onPress={() => router.push('/auth/register')}
            activeOpacity={0.8}
          >
            <ImageBackground
          source={require('@/assets/images/hero-bg.png')}
          style={styles.heroSection}
          imageStyle={styles.heroImage}
        >
          <View style={styles.overlay} />

          <Animated.View
            style={[
              styles.heroContent,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              },
            ]}
          >
            <View style={styles.logoCircle}>
              <Image
                source={require('@/assets/images/logoo.png')}
                style={styles.logoImage}
                resizeMode="contain"
              />
            </View>

            <Text style={styles.heroTitle}>
              Découvrez WAMA
            </Text>

            <Text style={styles.heroSubtitle}>
              Commandez, faites livrer et achetez tout ce dont vous avez besoin en quelques minutes.
            </Text>
          </Animated.View>
        </ImageBackground>
          </TouchableOpacity>
        </Animated.View>
        {/* TUTORIEL */}
        <View style={styles.stepsContainer}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Comment ça marche ?
          </Text>

          {steps.map((step, index) => (
            <Animated.View
              key={index}
              style={[
                styles.iosStepCard,
                {
                  backgroundColor: colors.card,
                  opacity: fadeAnim,
                  transform: [{ translateY: slideAnim }],
                },
              ]}
            >
              <View style={styles.stepHeader}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>{index + 1}</Text>
                </View>
                <Icon name={step.icon} size={22} color="#007AFF" />
              </View>

              <Text style={[styles.stepTitle, { color: colors.text }]}>
                {step.title}
              </Text>

              <Text style={[styles.stepDescription, { color: colors.textSecondary }]}>
                {step.description}
              </Text>
            </Animated.View>
          ))}
        </View>

        {/* CTA */}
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
            onPress={() => router.push('/auth/register')}
            activeOpacity={0.8}
          >
            <Text style={styles.primaryButtonText}>Commencer</Text>
          </TouchableOpacity>
        </Animated.View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },

  heroSection: {
    height: 350,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    borderRadius: 24,
    overflow: 'hidden',
  },

  heroImage: {
    borderRadius: 24,
  },

  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },

  heroContent: {
    alignItems: 'center',
    paddingHorizontal: 20,
    
  },

  logoCircle: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },

  logoImage: {
    width: 40,
    height: 40,
  },

  heroTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 10,
  },

  heroSubtitle: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
    lineHeight: 22,
  },

  stepsContainer: {
    marginTop: 10,
  },

  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 20,
  },

  iosStepCard: {
    padding: 18,
    borderRadius: 20,
    marginBottom: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
      },
      android: {
        elevation: 3,
      },
    }),
  },

  stepHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },

  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#E5E5EA',
    alignItems: 'center',
    justifyContent: 'center',
  },

  stepNumberText: {
    fontSize: 14,
    fontWeight: '600',
  },

  stepTitle: {
    fontSize: 17,
    fontWeight: '600',
    marginBottom: 4,
  },

  stepDescription: {
    fontSize: 14,
    lineHeight: 20,
  },

  ctaContainer: {
    marginTop: 30,
  },

  primaryButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
  },

  primaryButtonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '600',
  },
});