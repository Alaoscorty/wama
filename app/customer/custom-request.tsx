import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon } from '@/components/icons';
import { useTheme } from '@/contexts/ThemeContext';
import { Colors } from '@/theme';
import { useRouter } from 'expo-router';
import { customRequestsApi } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';
import * as ImagePicker from 'expo-image-picker';
import { Alert } from 'react-native';

const categories = [
  { key: 'food', label: 'Nourriture', icon: '🍽️' },
  { key: 'shopping', label: 'Shopping', icon: '🛍️' },
  { key: 'electronics', label: 'Électronique', icon: '📱' },
  { key: 'pharmacy', label: 'Pharmacie', icon: '💊' },
  { key: 'documents', label: 'Documents', icon: '📄' },
  { key: 'other', label: 'Autre', icon: '📦' },
];

export default function CustomRequestScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { user } = useAuth();
  const [description, setDescription] = useState('');
  const [budget, setBudget] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [address, setAddress] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [imageUris, setImageUris] = useState<string[]>([]);

  const pickImages = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission refusée', 'Accès à la galerie requis');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 0.8,
    });
    if (result.canceled) return;
    const uris = (result.assets || []).map((a) => a.uri).filter(Boolean);
    setImageUris(uris.slice(0, 5));
  };

  const handleSubmit = async () => {
    if (!description || !budget || !selectedCategory) {
      return;
    }

    setIsSubmitting(true);
    try {
      await customRequestsApi.create(
        {
          description,
          budget: parseInt(budget, 10),
          category: selectedCategory,
          images: imageUris as any,
        },
        user?.id || 'guest'
      );
      router.push('/customer/orders');
    } catch (error) {
      console.error('Failed to create request:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const isValid = description.length > 10 && budget && selectedCategory;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
<Icon name="ArrowLeft" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          Demande personnalisée
        </Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={[styles.infoCard, { backgroundColor: Colors.blue[500] }]}>
          <Text style={styles.infoTitle}>Comment ça marche ?</Text>
          <Text style={styles.infoText}>
            Décrivez ce dont vous avez besoin, fixez votre budget et nos livreurs s{"'"}occuperont de tout !
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={[styles.label, { color: colors.text }]}>
            Catégorie de la demande
          </Text>
          <View style={styles.categoriesGrid}>
            {categories.map((cat) => (
              <TouchableOpacity
                key={cat.key}
                style={[
                  styles.categoryCard,
                  {
                    backgroundColor:
                      selectedCategory === cat.key ? Colors.blue[500] : colors.card,
                    borderColor: colors.border,
                  },
                ]}
                onPress={() => setSelectedCategory(cat.key)}
              >
                <Text style={styles.categoryIcon}>{cat.icon}</Text>
                <Text
                  style={[
                    styles.categoryLabel,
                    {
                      color: selectedCategory === cat.key ? '#FFFFFF' : colors.text,
                    },
                  ]}
                >
                  {cat.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.label, { color: colors.text }]}>
            Décrivez votre besoin
          </Text>
          <TextInput
            style={[
              styles.textArea,
              {
                backgroundColor: colors.input,
                borderColor: colors.border,
                color: colors.text,
              },
            ]}
            placeholder="Ex: J'ai besoin d'un gâteau d'anniversaire pour 10 personnes, saveur chocolat..."
            placeholderTextColor={colors.textMuted}
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={5}
            textAlignVertical="top"
          />
          <Text style={[styles.charCount, { color: colors.textMuted }]}>
            {description.length} caractères (min. 10)
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={[styles.label, { color: colors.text }]}>
            Votre budget (FCFA)
          </Text>
          <View
            style={[
              styles.inputContainer,
              { backgroundColor: colors.input, borderColor: colors.border },
            ]}
          >
<Icon name="Tag" size={20} color={colors.textMuted} />
            <TextInput
              style={[styles.input, { color: colors.text }]}
              placeholder="Ex: 15000"
              placeholderTextColor={colors.textMuted}
              value={budget}
              onChangeText={setBudget}
              keyboardType="numeric"
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.label, { color: colors.text }]}>
            Adresse de livraison
          </Text>
          <View
            style={[
              styles.inputContainer,
              { backgroundColor: colors.input, borderColor: colors.border },
            ]}
          >
            <Icon name="MapPin" size={20} color={colors.textMuted} />
            <TextInput
              style={[styles.input, { color: colors.text }]}
              placeholder="Ex: Rue des Jardins, Cocody"
              placeholderTextColor={colors.textMuted}
              value={address}
              onChangeText={setAddress}
            />
          </View>
        </View>

        <TouchableOpacity style={styles.imageUpload} onPress={pickImages}>
          <View
            style={[
              styles.uploadBox,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
        <Icon name="Camera" size={32} color={colors.textMuted} />
            <Text style={[styles.uploadText, { color: colors.textSecondary }]}>
              {imageUris.length ? `${imageUris.length} photo(s) sélectionnée(s)` : 'Ajouter des photos (optionnel)'}
            </Text>
          </View>
        </TouchableOpacity>
      </ScrollView>

      <View style={[styles.footer, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.budgetSummary}>
          <Text style={[styles.budgetLabel, { color: colors.textSecondary }]}>
            Budget estimé
          </Text>
          <Text style={[styles.budgetValue, { color: colors.text }]}>
            {budget ? `${parseInt(budget || '0', 10).toLocaleString()} FCFA` : '--'}
          </Text>
        </View>
        <TouchableOpacity
          style={[
            styles.submitButton,
            {
              backgroundColor: isValid ? Colors.blue[500] : colors.textMuted,
            },
          ]}
          onPress={handleSubmit}
          disabled={!isValid || isSubmitting}
        >
<Icon name="Send" size={20} color="#FFFFFF" />
          <Text style={styles.submitButtonText}>
            {isSubmitting ? 'Envoi...' : 'Envoyer la demande'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  scrollContent: {
    padding: 16,
  },
  infoCard: {
    padding: 20,
    borderRadius: 16,
    marginBottom: 24,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.9)',
    lineHeight: 20,
  },
  section: {
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  categoryCard: {
    width: '30%',
    alignItems: 'center',
    paddingVertical: 16,
    borderRadius: 12,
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
  categoryIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  categoryLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  textArea: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    fontSize: 15,
    minHeight: 120,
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
  charCount: {
    fontSize: 12,
    marginTop: 8,
    textAlign: 'right',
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
  imageUpload: {
    marginBottom: 24,
  },
  uploadBox: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderRadius: 12,
    padding: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadText: {
    fontSize: 14,
    marginTop: 8,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderTopWidth: 1,
    gap: 16,
  },
  budgetSummary: {
    flex: 1,
  },
  budgetLabel: {
    fontSize: 12,
  },
  budgetValue: {
    fontSize: 18,
    fontWeight: '700',
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    gap: 8,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});
