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
import { authService } from '@/services/auth';
import { useTranslation } from 'react-i18next';

type Step = 'email' | 'security' | 'reset';

const SECURITY_QUESTIONS = [
  "Quel était le nom de votre première école ?",
  "Quel était le nom de votre premier animal de compagnie ?",
  "Dans quelle ville êtes-vous né(e) ?"
];

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  useTranslation();

  const [currentStep, setCurrentStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [securityAnswer1, setSecurityAnswer1] = useState('');
  const [securityAnswer2, setSecurityAnswer2] = useState('');
  const [securityAnswer3, setSecurityAnswer3] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [verifiedUser, setVerifiedUser] = useState<any>(null);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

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

  const handleNext = async () => {
    setError('');
    setIsLoading(true);

    try {
      if (currentStep === 'email') {
        if (!email || !phone || !name) {
          setError('Veuillez remplir tous les champs');
          return;
        }
        const exists = await authService.userExists(phone) || await authService.userExists(email);
        if (!exists) {
          setError('Utilisateur introuvable');
          return;
        }
        setCurrentStep('security');
      } else if (currentStep === 'security') {
        if (!securityAnswer1 || !securityAnswer2 || !securityAnswer3) {
          setError('Veuillez répondre à toutes les questions');
          return;
        }
        const user = await authService.verifySecurityAnswers(phone, [securityAnswer1, securityAnswer2, securityAnswer3]);
        if (user) {
          setVerifiedUser(user);
          setCurrentStep('reset');
        } else {
          setError('Réponses incorrectes');
        }
      } else if (currentStep === 'reset') {
        if (!newPassword || !confirmPassword) {
          setError('Veuillez remplir tous les champs');
          return;
        }
        if (newPassword.length < 6) {
          setError('Mot de passe trop court (min 6 chars)');
          return;
        }
        if (newPassword !== confirmPassword) {
          setError('Mots de passe ne correspondent pas');
          return;
        }
        await authService.resetPassword(verifiedUser.id, newPassword);
        router.replace('/auth/login');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Une erreur est survenue';
      setError('Erreur: ' + errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const getStepTitle = () => {
    switch (currentStep) {
      case 'email':
        return 'Récupération mot de passe';
      case 'security':
        return 'Questions sécurité';
      case 'reset':
        return 'Nouveau mot de passe';
      default:
        return '';
    }
  };

  const getStepDescription = () => {
    switch (currentStep) {
      case 'email':
        return 'Entrez vos infos pour vérification';
      case 'security':
        return 'Répondez à vos questions sécurité';
      case 'reset':
        return 'Nouveau mot de passe sécurisé';
    }
  };

  const renderContent = () => {
    switch (currentStep) {
      case 'email':
        return (
          <Animated.View style={[styles.form, { opacity: fadeAnim, transform: [{ translateX: slideAnim }] }]}>
            <View style={[styles.inputContainer, { backgroundColor: colors.input, borderColor: colors.border }]}>
              <Icon name="Mail" size={20} color={colors.textMuted} />
              <TextInput style={[styles.input, { color: colors.text }]} placeholder="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" placeholderTextColor={colors.textMuted} />
            </View>
            <View style={[styles.inputContainer, { backgroundColor: colors.input, borderColor: colors.border }]}>
              <Icon name="Phone" size={20} color={colors.textMuted} />
              <TextInput style={[styles.input, { color: colors.text }]} placeholder="Téléphone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholderTextColor={colors.textMuted} />
            </View>
            <View style={[styles.inputContainer, { backgroundColor: colors.input, borderColor: colors.border }]}>
              <Icon name="User" size={20} color={colors.textMuted} />
              <TextInput style={[styles.input, { color: colors.text }]} placeholder="Nom complet" value={name} onChangeText={setName} placeholderTextColor={colors.textMuted} />
            </View>
          </Animated.View>
        );

      case 'security':
        return (
          <Animated.View style={[styles.form, { opacity: fadeAnim, transform: [{ translateX: slideAnim }] }]}>
            <Text style={[styles.verifyText, { color: colors.textSecondary }]}>Répondez à vos questions sécurité</Text>
            <View style={styles.questionsContainer}>
              {SECURITY_QUESTIONS.map((q, i) => (
                <View key={i} style={styles.questionItem}>
                  <Text style={[styles.questionLabel, { color: colors.text }]}>{q}</Text>
                  <View style={[styles.inputContainer, { backgroundColor: colors.input, borderColor: colors.border }]}>
                    <Icon name="Lock" size={20} color={colors.textMuted} />
                    <TextInput 
                      style={[styles.input, { color: colors.text }]} 
                      placeholder="Réponse" 
                      value={i===0 ? securityAnswer1 : i===1 ? securityAnswer2 : securityAnswer3}
                      onChangeText={t => {
                        if (i===0) setSecurityAnswer1(t);
                        else if (i===1) setSecurityAnswer2(t);
                        else setSecurityAnswer3(t);
                      }}
                      placeholderTextColor={colors.textMuted}
                    />
                  </View>
                </View>
              ))}
            </View>
          </Animated.View>
        );

      case 'reset':
        return (
          <Animated.View style={[styles.form, { opacity: fadeAnim, transform: [{ translateX: slideAnim }] }]}>
            <View style={[styles.inputContainer, { backgroundColor: colors.input, borderColor: colors.border }]}>
              <Icon name="Lock" size={20} color={colors.textMuted} />
              <TextInput style={[styles.input, { color: colors.text }]} placeholder="Nouveau mot de passe" value={newPassword} onChangeText={setNewPassword} secureTextEntry={!showPassword} placeholderTextColor={colors.textMuted} />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                {showPassword ? <Icon name="EyeOff" size={20} color={colors.textMuted} /> : <Icon name="Eye" size={20} color={colors.textMuted} />}
              </TouchableOpacity>
            </View>
            <View style={[styles.inputContainer, { backgroundColor: colors.input, borderColor: colors.border }]}>
              <Icon name="Lock" size={20} color={colors.textMuted} />
              <TextInput style={[styles.input, { color: colors.text }]} placeholder="Confirmer" value={confirmPassword} onChangeText={setConfirmPassword} secureTextEntry={!showPassword} placeholderTextColor={colors.textMuted} />
            </View>
          </Animated.View>
        );

      default:
        return null;
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.keyboardView}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          <TouchableOpacity style={styles.backButton} onPress={() => {
            if (currentStep === 'email') router.back();
            else setCurrentStep(currentStep === 'security' ? 'email' : 'security');
          }}>
            <Icon name="ArrowLeft" size={24} color={colors.text} />
          </TouchableOpacity>

          <View style={styles.header}>
            <View style={[styles.iconContainer, { backgroundColor: `${colors.primary}15` }]}>
              <Icon name="Lock" size={32} color={colors.primary} />
            </View>
            <Text style={[styles.title, { color: colors.text }]}>{getStepTitle()}</Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{getStepDescription()}</Text>
          </View>

          {renderContent()}

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          <TouchableOpacity style={[styles.nextButton, { backgroundColor: colors.primary }]} onPress={handleNext} disabled={isLoading}>
            <Text style={styles.nextButtonText}>
              {isLoading ? 'Chargement...' : currentStep === 'reset' ? 'Réinitialiser' : 'Continuer'}
            </Text>
          </TouchableOpacity>

          <View style={styles.loginContainer}>
            <Text style={[styles.loginText, { color: colors.textSecondary }]}>
              Vous vous souvenez de votre mot de passe ?
            </Text>
            <TouchableOpacity onPress={() => router.push('/auth/login')}>
              <Text style={[styles.loginLink, { color: colors.primary }]}>Se connecter</Text>
            </TouchableOpacity>
          </View>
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
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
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
  verifyContainer: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  verifyText: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 24,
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
});
