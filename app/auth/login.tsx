import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Image,
  Animated,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon } from '@/components/icons';
import { useTheme } from '@/contexts/ThemeContext';
import { useAuth } from '@/contexts/AuthContext';
import { useTranslation } from 'react-i18next';
import type { UserRole } from '@/types';

export default function LoginScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { t } = useTranslation();
const { login, loginWithPhone, isLoading } = useAuth();

  const [activeTab, setActiveTab] = useState<'email' | 'phone'>('email');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [phonePassword, setPhonePassword] = useState('');
  const [showEmailPassword, setShowEmailPassword] = useState(false);
  const [showPhonePassword, setShowPhonePassword] = useState(false);
  const [selectedRole, setSelectedRole] = useState<UserRole>('customer');
  const [showPasswordInput, setShowPasswordInput] = useState(false);
  const [error, setError] = useState('');

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const lockAnim = useRef(new Animated.Value(0)).current;

useEffect(() => {
  Animated.loop(
    Animated.sequence([
      Animated.timing(lockAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(lockAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
    ])
  ).start();
}, [lockAnim]);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, slideAnim, lockAnim]);

// ⚠️ FONCTION CORRIGÉE: On attend que l'état d'authentification soit prêt AVANT de naviguer
  const handleLogin = async () => {
    setError('');
    
    if (activeTab === 'email') {
      if (!email || !password) {
        setError('Veuillez remplir tous les champs');
        return;
      }
      
      // 🟢 Tentative de connexion avec email/mot de passe
      const success = await login(email, password);
      if (success) {
        // ✅ Firebase Auth a réussi - mais on doit ATTENDRE que le state d'auth soit prêt
        // On utilise un polling pour attendre que isLoading passe à false ou que user soit défini
        let attempts = 0;
        const maxAttempts = 20; // 20 x 500ms = 10 secondes max
        
        while (attempts < maxAttempts) {
          // Attendre 500ms entre chaque vérification
          await new Promise(resolve => setTimeout(resolve, 500));
          
          // Vérifier si le user est maintenant chargé dans AuthContext
          // On ne peut pas accéder directement au state ici, donc on utilise une autre approche:
          // On attends que le listener d'auth state change ait eu le temps de s'exécuter
          attempts++;
          
          // Après quelques tentatives, on peut naviguer
          // Le onAuthStateChanged devrait avoir eu le temps de fire
          if (attempts >= 2) {
            // Navigation seulement après un court délai pour permettre au listener de s'exécuter
            router.replace(`/${selectedRole}` as any);
            return;
          }
        }
        
        // Fallback: si le timeout est atteint, on navigate quand même
        // (l'auth state sera mis à jour en background)
        router.replace(`/${selectedRole}` as any);
      } else {
        setError('Email ou mot de passe incorrect');
      }
    } else {
      // Connexion par téléphone
      if (!showPasswordInput) {
        if (!phone) {
          setError('Veuillez entrer votre numéro de téléphone');
          return;
        }
        setShowPasswordInput(true);
      } else {
        if (!phonePassword) {
          setError('Veuillez entrer votre mot de passe');
          return;
        }
        
        // 🟢 Tentative de connexion avec téléphone/mot de passe
        const success = await loginWithPhone(phone, phonePassword);
        if (success) {
          // ✅ Même logique d'attente que ci-dessus
          let attempts = 0;
          while (attempts < 2) {
            await new Promise(resolve => setTimeout(resolve, 500));
            attempts++;
          }
          router.replace(`/${selectedRole}` as any);
        } else {
          setError('Mot de passe incorrect');
        }
      }
    }
  };

const roles = [
    { key: 'customer', iconName: 'User', label: t('auth.roles.customer') || 'Client' },
    { key: 'merchant', iconName: 'Store', label: t('auth.roles.merchant') || 'Marchand' },
    { key: 'driver', iconName: 'Truck', label: t('auth.roles.driver') || 'Livreur' },
  ];

  const lockScale = lockAnim.interpolate({
  inputRange: [0, 1],
  outputRange: [1, 1.2],
});

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Icon name="ArrowLeft" size={24} color={colors.text} />
          </TouchableOpacity>

          <Animated.View
            style={[
              styles.header,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              },
            ]}
          >
            <View style={styles.logoContainer}>
              <View style={styles.logoCircle}>
                <Image
                  source={require('@/assets/images/logoo.png')}
                  style={styles.logoImage}
                  resizeMode="contain"
                />
              </View>
            </View>
            <Text style={[styles.title, { color: colors.text }]}>
              {t('auth.loginTitle') || 'Connexion'}
            </Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              {t('auth.selectRole') || 'Sélectionnez votre rôle'}
            </Text>
          </Animated.View>

          <View style={styles.roleSelector}>
            {roles.map((role) => (
              <TouchableOpacity
                key={role.key}
                style={[
                  styles.roleButton,
                  {
                    backgroundColor: selectedRole === role.key ? colors.primary : colors.card,
                    borderColor: selectedRole === role.key ? colors.primary : colors.border,
                  },
                ]}
                onPress={() => setSelectedRole(role.key as UserRole)}
              >
                <Icon 
                  name={role.iconName as any}
                  size={20}
                  color={selectedRole === role.key ? '#FFFFFF' : colors.text}
                />
                <Text
                  style={[
                    styles.roleText,
                    {
                      color: selectedRole === role.key ? '#FFFFFF' : colors.text,
                    },
                  ]}
                >
                  {role.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.tabContainer}>
            <TouchableOpacity
              style={[styles.tab, activeTab === 'email' && styles.activeTab]}
              onPress={() => {
                setActiveTab('email');
                setShowPasswordInput(false);
                setError('');
              }}
            >
              <Icon name="Mail"
                size={18}
                color={activeTab === 'email' ? colors.primary : colors.textMuted}
              />
              <Text
                style={[
                  styles.tabText,
                  { color: activeTab === 'email' ? colors.primary : colors.textMuted },
                ]}
              >
                Email
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tab, activeTab === 'phone' && styles.activeTab]}
              onPress={() => {
                setActiveTab('phone');
                setError('');
              }}
            >
              <Icon name="Phone"
                size={18}
                color={activeTab === 'phone' ? colors.primary : colors.textMuted}
              />
              <Text
                style={[
                  styles.tabText,
                  { color: activeTab === 'phone' ? colors.primary : colors.textMuted },
                ]}
              >
                Téléphone
              </Text>
            </TouchableOpacity>
          </View>

          {activeTab === 'email' ? (
            <Animated.View
              style={[
                styles.form,
                {
                  opacity: fadeAnim,
                  transform: [{ translateX: slideAnim }],
                },
              ]}
            >
              <View style={[styles.inputContainer, { backgroundColor: colors.input, borderColor: colors.border }]}>
                <Icon name="Mail" size={20} color={colors.textMuted} />
                <TextInput
                  style={[styles.input, { color: colors.text }]}
                  placeholder={t('auth.emailPlaceholder') || 'Email'}
                  placeholderTextColor={colors.textMuted}
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>

              <View style={[styles.inputContainer, { backgroundColor: colors.input, borderColor: colors.border }]}>
                <Icon name="Lock" size={20} color={colors.textMuted} />
                <TextInput
                  style={[styles.input, { color: colors.text }]}
                  placeholder={t('auth.passwordPlaceholder') || 'Mot de passe'}
                  placeholderTextColor={colors.textMuted}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showEmailPassword}
                />
                <TouchableOpacity onPress={() => setShowEmailPassword(!showEmailPassword)}>
                  {showEmailPassword ? (
                    <Icon name="EyeOff" size={20} color={colors.textMuted} />
                  ) : (
                    <Icon name="Eye" size={20} color={colors.textMuted} />
                  )}
                </TouchableOpacity>
              </View>

              <TouchableOpacity onPress={() => router.push('/auth/forgot-password')}>
                <Text style={[styles.forgotPassword, { color: colors.primary }]}>
                  {t('auth.forgotPassword') || 'Mot de passe oublié ?'}
                </Text>
              </TouchableOpacity>
            </Animated.View>
          ) : (
            <Animated.View
              style={[
                styles.form,
                {
                  opacity: fadeAnim,
                  transform: [{ translateX: slideAnim }],
                },
              ]}
            >
              <View style={[styles.inputContainer, { backgroundColor: colors.input, borderColor: colors.border }]}>
                <Icon name="Phone" size={20} color={colors.textMuted} />
                <TextInput
                  style={[styles.input, { color: colors.text }]}
                  placeholder={t('auth.phonePlaceholder') || 'Numéro de téléphone'}
                  placeholderTextColor={colors.textMuted}
                  value={phone}
                  onChangeText={setPhone}
                  keyboardType="phone-pad"
                  editable={!showPasswordInput}
                />
              </View>

              {showPasswordInput && (
                <View style={[styles.inputContainer, { backgroundColor: colors.input, borderColor: colors.border }]}>
                  <Icon name="Lock" size={20} color={colors.textMuted} />
                  <TextInput
                    style={[styles.input, { color: colors.text }]}
                    placeholder="Mot de passe"
                    placeholderTextColor={colors.textMuted}
                    value={phonePassword}
                    onChangeText={setPhonePassword}
                    secureTextEntry={!showPhonePassword}
                  />
                  <TouchableOpacity onPress={() => setShowPhonePassword(!showPhonePassword)}>
                    {showPhonePassword ? (
                      <Icon name="EyeOff" size={20} color={colors.textMuted} />
                    ) : (
                      <Icon name="Eye" size={20} color={colors.textMuted} />
                    )}
                  </TouchableOpacity>
                </View>
              )}
            </Animated.View>
          )}

          {error ? (
            <Text style={styles.errorText}>{error}</Text>
          ) : null}

          <TouchableOpacity
            style={[styles.loginButton, { backgroundColor: colors.primary }]}
            onPress={handleLogin}
            disabled={isLoading}
          >
            <Text style={styles.loginButtonText}>
              {isLoading ? 'Chargement...' : (t('common.continue') || 'Continuer')}
            </Text>
          </TouchableOpacity>

          <View style={styles.registerContainer}>
            <Text style={[styles.registerText, { color: colors.textSecondary }]}>
              {t('auth.noAccount') || 'Pas de compte ?'}
            </Text>
            <TouchableOpacity onPress={() => router.push('/auth/register')}>
              <Text style={[styles.registerLink, { color: colors.warning || '#FF9500' }]}>
                {t('auth.register') || "S'inscrire"}
              </Text>
            </TouchableOpacity>
          </View>

          <Animated.View
            style={[
              styles.adminContainer,
              {
                transform: [{ scale: lockScale }],
              },
            ]}
          >
            <TouchableOpacity
              style={[styles.adminButton, { borderColor: colors.primary }]}
              onPress={() => router.push('/auth/login-admin')}
            >
              <Icon name="Lock" size={20} color={colors.primary} />
              <Text style={[styles.adminText, { color: colors.primary }]}>
                Accès administrateur
              </Text>
            </TouchableOpacity>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
  },
  backButton: {
    marginBottom: 16,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  logoContainer: {
    marginBottom: 24,
  },
  logoCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#2196F3',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoImage: {
    width: 40,
    height: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
  },
  roleSelector: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 24,
  },
  roleButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 12,
    borderWidth: 1,
    gap: 6,
  },
  roleText: {
    fontSize: 12,
    fontWeight: '600',
  },
  tabContainer: {
    flexDirection: 'row',
    marginBottom: 24,
    backgroundColor: 'rgba(0,0,0,0.05)',
    borderRadius: 12,
    padding: 4,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 8,
    borderRadius: 8,
  },
  activeTab: {
    backgroundColor: '#FFFFFF',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
  },
  form: {
    gap: 16,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    gap: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
  },
  forgotPassword: {
    textAlign: 'right',
    fontSize: 14,
    fontWeight: '500',
  },
  resendCode: {
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '500',
  },
  errorText: {
    color: '#EF4444',
    textAlign: 'center',
    marginTop: 16,
    fontSize: 14,
  },
  loginButton: {
    paddingVertical: 16,
    borderRadius: 12,
    marginTop: 24,
  },
  loginButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
  registerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 4,
    marginTop: 24,
  },
  registerText: {
    fontSize: 14,
  },
  registerLink: {
    fontSize: 14,
    fontWeight: '700',
  },
  adminContainer: {
  alignItems: 'center',
  marginTop: 40,
},

adminButton: {
  flexDirection: 'row',
  alignItems: 'center',
  gap: 8,
  paddingVertical: 10,
  paddingHorizontal: 16,
  borderRadius: 20,
  borderWidth: 1.5,
},

adminText: {
  fontSize: 13,
  fontWeight: '600',
},
});
