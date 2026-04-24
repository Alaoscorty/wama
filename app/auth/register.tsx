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
  Animated,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon } from '@/components/icons';
import { useTheme } from '@/contexts/ThemeContext';
import { useAuth } from '@/contexts/AuthContext';
import { useTranslation } from 'react-i18next';
import type { UserRole } from '@/types';

const steps = ['role', 'info', 'security'] as const;
type Step = typeof steps[number];

const SECURITY_QUESTIONS = [
  "Quel était le nom de votre première école ?",
  "Quel était le nom de votre premier animal de compagnie ?",
  "Dans quelle ville êtes-vous né(e) ?"
];

export default function RegisterScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { t } = useTranslation();
  const { register, isLoading } = useAuth();

  const [currentStep, setCurrentStep] = useState<Step>('role');
  const [selectedRole, setSelectedRole] = useState<UserRole>('customer');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [securityAnswer1, setSecurityAnswer1] = useState('');
  const [securityAnswer2, setSecurityAnswer2] = useState('');
  const [securityAnswer3, setSecurityAnswer3] = useState('');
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
  }, [currentStep, fadeAnim, slideAnim]);

  type RoleType = { key: UserRole; iconName: string; label: string; description: string };
  const roles: RoleType[] = [
    { 
      key: 'customer', 
      iconName: 'User', 
      label: t('auth.roles.customer') || 'Client',
      description: 'Commandez des produits et faites des demandes personnalisées'
    },
    { 
      key: 'merchant', 
      iconName: 'Store', 
      label: t('auth.roles.merchant') || 'Marchand',
      description: 'Vendez vos produits et gérez votre boutique'
    },
    { 
      key: 'driver', 
      iconName: 'Truck', 
      label: t('auth.roles.driver') || 'Livreur',
      description: "Livrez des commandes et gagnez de l'argent"
    },
  ];

  const handleNext = () => {
    setError('');
    
    if (currentStep === 'role') {
      setCurrentStep('info');
    } else if (currentStep === 'info') {
      if (!name || !email || !phone || !password) {
        setError('Veuillez remplir tous les champs');
        return;
      }
      if (password !== confirmPassword) {
        setError('Les mots de passe ne correspondent pas');
        return;
      }
      setCurrentStep('security');
    } else if (currentStep === 'security') {
      if (!securityAnswer1 || !securityAnswer2 || !securityAnswer3) {
        setError('Veuillez répondre à toutes les questions de sécurité');
        return;
      }
      void handleRegister();
    }
  };

  const handleRegister = async () => {
    const success = await register({
      name,
      email,
      phone,
      password,
      role: selectedRole,
      securityQuestions: SECURITY_QUESTIONS,
      securityAnswers: [securityAnswer1, securityAnswer2, securityAnswer3].map((a) => a.toLowerCase().trim()),
    });
    
    if (success) {
      router.replace(`/${selectedRole}`);
    } else {
      setError('Une erreur est survenue');
    }
  };

  const handleBack = () => {
    setError('');
    const currentIndex = steps.indexOf(currentStep);
    if (currentIndex > 0) {
      setCurrentStep(steps[currentIndex - 1]);
    } else {
      router.back();
    }
  };

  const lockScale = lockAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.2],
  });

  const getStepTitle = () => {
    switch (currentStep) {
      case 'role':
        return t('auth.selectRole') || 'Sélectionnez votre rôle';
      case 'info':
        return 'Vos informations';
      case 'security':
        return 'Questions de sécurité';
      default:
        return '';
    }
  };

  const renderStepIndicator = () => (
    <View style={styles.stepIndicator}>
      {steps.map((step, index) => (
        <View key={step} style={styles.stepContainer}>
          <View
            style={[
              styles.stepDot,
              {
                backgroundColor:
                  steps.indexOf(currentStep) >= index
                    ? colors.primary
                    : colors.border,
              },
            ]}
          >
            {steps.indexOf(currentStep) > index && (
              <Icon name="Check" size={12} color="#FFFFFF" />
            )}
          </View>
          {index < steps.length - 1 && (
            <View
              style={[
                styles.stepLine,
                {
                  backgroundColor:
                    steps.indexOf(currentStep) > index
                      ? colors.primary
                      : colors.border,
                },
              ]}
            />
          )}
        </View>
      ))}
    </View>
  );

  const renderContent = () => {
    switch (currentStep) {
      case 'role':
        return (
          <Animated.View
            style={[
              styles.content,
              {
                opacity: fadeAnim,
                transform: [{ translateX: slideAnim }],
              },
            ]}
          >
            {roles.map((role) => (
              <TouchableOpacity
                key={role.key}
                style={[
                  styles.roleCard,
                  {
                    backgroundColor: selectedRole === role.key ? `${colors.primary}15` : colors.card,
                    borderColor: selectedRole === role.key ? colors.primary : colors.border,
                    borderWidth: selectedRole === role.key ? 2 : 1,
                  },
                ]}
                onPress={() => setSelectedRole(role.key)}
              >
                <View
                  style={[
                    styles.roleIcon,
                    {
                      backgroundColor:
                        selectedRole === role.key ? colors.primary : colors.input,
                    },
                  ]}
                >
                  <Icon 
                    name={role.iconName as any}
                    size={24}
                    color={selectedRole === role.key ? '#FFFFFF' : colors.text}
                  />
                </View>
                <View style={styles.roleInfo}>
                  <Text style={[styles.roleTitle, { color: colors.text }]}>
                    {role.label}
                  </Text>
                  <Text
                    style={[styles.roleDescription, { color: colors.textSecondary }]}
                  >
                    {role.description}
                  </Text>
                </View>
                <View
                  style={[
                    styles.radioButton,
                    {
                      borderColor:
                        selectedRole === role.key ? colors.primary : colors.border,
                      backgroundColor:
                        selectedRole === role.key ? colors.primary : 'transparent',
                    },
                  ]}
                >
                  {selectedRole === role.key && <Icon name="Check" size={14} color="#FFFFFF" />}
                </View>
              </TouchableOpacity>
            ))}
          </Animated.View>
        );

      case 'info':
        return (
          <Animated.View
            style={[
              styles.content,
              styles.form,
              {
                opacity: fadeAnim,
                transform: [{ translateX: slideAnim }],
              },
            ]}
          >
            <View style={[styles.inputContainer, { backgroundColor: colors.input, borderColor: colors.border }]}>
              <Icon name="User" size={20} color={colors.textMuted} />
              <TextInput
                style={[styles.input, { color: colors.text }]}
                placeholder={t('auth.namePlaceholder') || 'Nom complet'}
                placeholderTextColor={colors.textMuted}
                value={name}
                onChangeText={setName}
              />
            </View>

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
              <Icon name="Phone" size={20} color={colors.textMuted} />
              <TextInput
                style={[styles.input, { color: colors.text }]}
                placeholder={t('auth.phonePlaceholder') || 'Téléphone'}
                placeholderTextColor={colors.textMuted}
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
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
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                {showPassword ? (
                  <Icon name="EyeOff" size={20} color={colors.textMuted} />
                ) : (
                  <Icon name="Eye" size={20} color={colors.textMuted} />
                )}
              </TouchableOpacity>
            </View>

            <View style={[styles.inputContainer, { backgroundColor: colors.input, borderColor: colors.border }]}>
              <Icon name="Lock" size={20} color={colors.textMuted} />
              <TextInput
                style={[styles.input, { color: colors.text }]}
                placeholder="Confirmer le mot de passe"
                placeholderTextColor={colors.textMuted}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry={!showPassword}
              />
            </View>
          </Animated.View>
        );

      case 'security':
        return (
          <Animated.View
            style={[
              styles.content,
              {
                opacity: fadeAnim,
                transform: [{ translateX: slideAnim }],
              },
            ]}
          >
            <View style={styles.verifyContainer}>
              <Text style={[styles.verifyText, { color: colors.textSecondary }]}>
                Répondez aux questions suivantes pour créer vos questions de sécurité
              </Text>
              
              <View style={styles.questionsContainer}>
                {SECURITY_QUESTIONS.map((question, index) => (
                  <View key={index} style={styles.questionItem}>
                    <Text style={[styles.questionLabel, { color: colors.text }]}>
                      {question}
                    </Text>
                    <View style={[styles.inputContainer, { backgroundColor: colors.input, borderColor: colors.border }]}>
                      <Icon name="HelpCircle" size={20} color={colors.textMuted} />
                      <TextInput
                        style={[styles.input, { color: colors.text }]}
                        placeholder="Votre réponse"
                        placeholderTextColor={colors.textMuted}
                        value={index === 0 ? securityAnswer1 : index === 1 ? securityAnswer2 : securityAnswer3}
                        onChangeText={(text) => {
                          if (index === 0) setSecurityAnswer1(text);
                          else if (index === 1) setSecurityAnswer2(text);
                          else setSecurityAnswer3(text);
                        }}
                      />
                    </View>
                  </View>
                ))}
              </View>
            </View>
          </Animated.View>
        );

      default:
        return null;
    }
  };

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
          <TouchableOpacity style={styles.backButton} onPress={handleBack}>
            <Icon name="ArrowLeft" size={24} color={colors.text} />
          </TouchableOpacity>

          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.text }]}>
              {t('auth.registerTitle') || 'Inscription'}
            </Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              {getStepTitle()}
            </Text>
          </View>

          {renderStepIndicator()}

          {renderContent()}

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          <TouchableOpacity
            style={[styles.nextButton, { backgroundColor: colors.primary }]}
            onPress={handleNext}
            disabled={isLoading}
          >
            <Text style={styles.nextButtonText}>
              {currentStep === 'security' ? (t('common.done') || 'Terminé') : (t('common.continue') || 'Continuer')}
            </Text>
          </TouchableOpacity>

          <View style={styles.loginContainer}>
            <Text style={[styles.loginText, { color: colors.textSecondary }]}>
              {t('auth.hasAccount') || 'Déjà un compte ?'}
            </Text>
            <TouchableOpacity onPress={() => router.push('/auth/login')}>
              <Text style={[styles.loginLink, { color: colors.warning || '#FF9500' }]}>
                {t('auth.login') || 'Se connecter'}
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
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
  },
  stepIndicator: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 32,
  },
  stepContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepLine: {
    width: 40,
    height: 2,
  },
  content: {
    gap: 12,
  },
  roleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
  },
  roleIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  roleInfo: {
    flex: 1,
    marginLeft: 16,
  },
  roleTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  roleDescription: {
    fontSize: 12,
    lineHeight: 16,
  },
  radioButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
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
  verifyContainer: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  verifyText: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 24,
  },
  questionsContainer: {
    gap: 16,
    marginBottom: 24,
  },
  questionItem: {
    gap: 8,
  },
  questionLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  otpContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 24,
  },
  otpInput: {
    width: 48,
    height: 56,
    borderRadius: 12,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  otpText: {
    fontSize: 24,
    fontWeight: '700',
  },
  hiddenInput: {
    position: 'absolute',
    opacity: 0,
    width: 1,
    height: 1,
  },
  resendText: {
    fontSize: 14,
    fontWeight: '600',
  },
  errorText: {
    color: '#EF4444',
    textAlign: 'center',
    marginTop: 16,
    fontSize: 14,
  },
  nextButton: {
    paddingVertical: 16,
    borderRadius: 12,
    marginTop: 24,
  },
  nextButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 4,
    marginTop: 24,
  },
  loginText: {
    fontSize: 14,
  },
  loginLink: {
    fontSize: 14,
    fontWeight: '700',
  },
  adminContainer: {
    marginTop: 24,
    alignItems: 'center',
  },
  adminButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    borderWidth: 2,
  },
  adminText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
