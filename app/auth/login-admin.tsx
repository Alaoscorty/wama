import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Icon } from '@/components/icons';
import { useTheme } from '@/contexts/ThemeContext';
import { Colors } from '@/theme';

export default function AdminLogin() {
  const router = useRouter();
  const { colors } = useTheme();
  const [code, setCode] = useState('');
  const [isValid, setIsValid] = useState(false);

  const handleSubmit = () => {
    if (code === 'wama716') {
      router.push('/admin');
    } else {
      alert('Code admin incorrect');
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Icon name="Wallet" size={64} color={Colors.blue[500]} />
        <Text style={[styles.title, { color: colors.text }]}>Accès Admin</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Entrez le code d&#39;accès administrateur
        </Text>
      </View>

      <View style={[styles.codeContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <TextInput
          style={[styles.codeInput, { color: colors.text, backgroundColor: colors.input }]}
          value={code}
          onChangeText={(text) => {
            setCode(text);
            setIsValid(text === 'wama716');
          }}
          placeholder="Code admin"
          placeholderTextColor={colors.textMuted}
          maxLength={8}
          autoCapitalize="characters"
          secureTextEntry
        />
        {isValid && (
          <Icon name="Check" size={24} color={Colors.green[500]} />
        )}
      </View>

      <TouchableOpacity
        style={[
          styles.submitButton,
          {
            backgroundColor: isValid ? Colors.green[500] : Colors.gray[400],
          },
        ]}
        onPress={handleSubmit}
        disabled={!isValid}
      >
        <Text style={styles.submitButtonText}>Accéder au dashboard</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
        <Text style={[styles.backText, { color: colors.primary }]}>Retour</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    gap: 32,
  },
  header: {
    alignItems: 'center',
    gap: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 22,
  },
  codeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    gap: 12,
  },
  codeInput: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderRadius: 12,
    textAlign: 'center',
  },
  submitButton: {
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: 'center',
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },
  backButton: {
    alignItems: 'center',
  },
  backText: {
    fontSize: 16,
    fontWeight: '600',
  },
});

