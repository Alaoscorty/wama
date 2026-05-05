import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon } from '@/components/icons';
import { useTheme } from '@/contexts/ThemeContext';
import { useAuth } from '@/contexts/AuthContext';
import { Colors } from '@/theme';

export default function RegisterAdmin() {
  const router = useRouter();
  const { colors } = useTheme();
  const { login, register } = useAuth();
  
  const [name, setName] = useState('');
  const [email, setEmail] = useState('admin@admin.com');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleRegister = async () => {
    if (!name.trim()) {
      setError('Veuillez entrer votre nom');
      return;
    }
    if (!email.trim()) {
      setError('Veuillez entrer votre email');
      return;
    }
    if (!phone.trim()) {
      setError('Veuillez entrer votre téléphone');
      return;
    }
    if (!password.trim()) {
      setError('Veuillez entrer un mot de passe');
      return;
    }
    if (password.length < 6) {
      setError('Le mot de passe doit contenir au moins 6 caractères');
      return;
    }
    if (password !== confirmPassword) {
      setError('Les mots de passe ne correspondent pas');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const loginSuccess = await login(email, password);
      if (loginSuccess) {
        router.replace('/admin');
        return;
      }

      const success = await register({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        password: password,
        role: 'admin',
      });

      if (success) {
        Alert.alert('Succès', 'Compte admin créé avec succès!');
        router.replace('/admin');
      } else {
        setError('Échec de la création du compte');
      }
    } catch (err: any) {
      console.error('Admin register error:', err);
      if (err.message?.includes('email-already-in-use')) {
        setError('Ce compte existe déjà. Essayez de vous connecter.');
      } else {
        setError(err.message || 'Erreur création compte admin');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Icon name="Lock" size={64} color={Colors.blue[500]} />
          <Text style={[styles.title, { color: colors.text }]}>Créer compte Admin</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Créez votre compte administrateur
          </Text>
        </View>

        <View style={[styles.inputContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Icon name="User" size={20} color={colors.textMuted} />
          <TextInput
            style={[styles.input, { color: colors.text }]}
            value={name}
            onChangeText={setName}
            placeholder="Nom complet"
            placeholderTextColor={colors.textMuted}
            autoCapitalize="words"
          />
        </View>

        <View style={[styles.inputContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Icon name="Mail" size={20} color={colors.textMuted} />
          <TextInput
            style={[styles.input, { color: colors.text }]}
            value={email}
            onChangeText={setEmail}
            placeholder="Email"
            placeholderTextColor={colors.textMuted}
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>

        <View style={[styles.inputContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Icon name="Phone" size={20} color={colors.textMuted} />
          <TextInput
            style={[styles.input, { color: colors.text }]}
            value={phone}
            onChangeText={setPhone}
            placeholder="Téléphone"
            placeholderTextColor={colors.textMuted}
            keyboardType="phone-pad"
          />
        </View>

        <View style={[styles.inputContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Icon name="Lock" size={20} color={colors.textMuted} />
          <TextInput
            style={[styles.input, { color: colors.text }]}
            value={password}
            onChangeText={setPassword}
            placeholder="Mot de passe"
            placeholderTextColor={colors.textMuted}
            secureTextEntry={!showPassword}
            autoCapitalize="none"
          />
          <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
            <Icon name={showPassword ? "EyeOff" : "Eye"} size={20} color={colors.textMuted} />
          </TouchableOpacity>
        </View>

        <View style={[styles.inputContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Icon name="Lock" size={20} color={colors.textMuted} />
          <TextInput
            style={[styles.input, { color: colors.text }]}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder="Confirmer mot de passe"
            placeholderTextColor={colors.textMuted}
            secureTextEntry={!showPassword}
            autoCapitalize="none"
          />
        </View>

        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        <TouchableOpacity
          style={[
            styles.submitButton,
            {
              backgroundColor: name && email && phone && password && confirmPassword === password 
                ? Colors.blue[500] 
                : Colors.gray[400],
            },
          ]}
          onPress={handleRegister}
          disabled={loading || !name || !email || !phone || !password || password !== confirmPassword}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.submitButtonText}>Créer compte admin</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity style={styles.loginButton} onPress={() => router.push('/auth/login-admin')}>
          <Text style={[styles.loginText, { color: colors.primary }]}>Déjà un compte? Se connecter</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={[styles.backText, { color: colors.primary }]}>← Retour</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flexGrow: 1, justifyContent: 'center', padding: 24, gap: 16 },
  header: { alignItems: 'center', gap: 12, marginBottom: 24 },
  title: { fontSize: 28, fontWeight: '800' },
  subtitle: { fontSize: 16, textAlign: 'center', lineHeight: 22 },
  inputContainer: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 16, borderWidth: 1, gap: 12 },
  input: { flex: 1, fontSize: 16, paddingVertical: 0 },
  submitButton: { paddingVertical: 18, borderRadius: 16, alignItems: 'center', marginTop: 8 },
  submitButtonText: { color: '#FFFFFF', fontSize: 17, fontWeight: '700' },
  loginButton: { alignItems: 'center', paddingVertical: 12 },
  loginText: { fontSize: 16, fontWeight: '600' },
  backButton: { alignItems: 'center', paddingVertical: 12 },
  backText: { fontSize: 16, fontWeight: '600' },
  errorText: { color: '#EF4444', textAlign: 'center', fontSize: 14, fontWeight: '500' },
});
