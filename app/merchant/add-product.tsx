import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Switch,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon } from '@/components/icons';
import { useTheme } from '@/contexts/ThemeContext';
import { Colors } from '@/theme';
import { useRouter } from 'expo-router';
import { productsApi } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';
import type { ProductOption } from '@/types';
import * as ImagePicker from 'expo-image-picker';
import { uploadProductPhotoFromUri } from '@/services/upload';

const categories = ['Plats', 'Entrées', 'Desserts', 'Boissons', 'Vêtements', 'Accessoires', 'Autres'];

export default function AddProductScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('');
  const [isAvailable, setIsAvailable] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);
  const [preparationTime, setPreparationTime] = useState('');
  const [options, setOptions] = useState<ProductOption[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [photoUri, setPhotoUri] = useState<string | null>(null);

  const handleAddOption = () => {
    setOptions([
      ...options,
      {
        id: `opt_${Date.now()}`,
        name: '',
        choices: [],
        required: false,
        multiple: false,
      },
    ]);
  };

  const handleUpdateOption = (index: number, updates: Partial<ProductOption>) => {
    const newOptions = [...options];
    newOptions[index] = { ...newOptions[index], ...updates };
    setOptions(newOptions);
  };

  const handleAddChoice = (optionIndex: number) => {
    const newOptions = [...options];
    newOptions[optionIndex].choices.push({
      id: `choice_${Date.now()}`,
      name: '',
      price: 0,
    });
    setOptions(newOptions);
  };

  const handleUpdateChoice = (
    optionIndex: number,
    choiceIndex: number,
    updates: { name?: string; price?: string }
  ) => {
    const newOptions = [...options];
    if (updates.name !== undefined) {
      newOptions[optionIndex].choices[choiceIndex].name = updates.name;
    }
    if (updates.price !== undefined) {
      newOptions[optionIndex].choices[choiceIndex].price = parseInt(updates.price) || 0;
    }
    setOptions(newOptions);
  };

  const handleRemoveOption = (index: number) => {
    setOptions(options.filter((_, i) => i !== index));
  };

  const handleRemoveChoice = (optionIndex: number, choiceIndex: number) => {
    const newOptions = [...options];
    newOptions[optionIndex].choices = newOptions[optionIndex].choices.filter(
      (_, i) => i !== choiceIndex
    );
    setOptions(newOptions);
  };

  const { user } = useAuth();

  const pickPhoto = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission refusée', 'Accès à la galerie requis');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (result.canceled || !result.assets?.[0]) return;
    setPhotoUri(result.assets[0].uri);
  };

  const handleSubmit = async () => {
    if (!name || !price || !category) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs obligatoires');
      return;
    }

    setIsSubmitting(true);
    try {
      const ref = await productsApi.create({
        storeId: user?.storeId || 'default',
        name,
        description,
        price: parseInt(price, 10),
        category,
        isAvailable,
        isFeatured,
        preparationTime: preparationTime ? parseInt(preparationTime, 10) : undefined,
        options: options.filter((o) => o.name && o.choices.length > 0),
        rating: 0,
        reviewCount: 0,
      });

      const productId = (ref as any)?.id as string | undefined;
      if (productId && photoUri) {
        try {
          const url = await uploadProductPhotoFromUri(productId, photoUri);
          await productsApi.update(productId, { imageUrl: url });
        } catch (e) {
          console.warn('Upload product photo failed:', e);
        }
      }

      Alert.alert('Succès', 'Produit ajouté avec succès', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (error) {
      Alert.alert('Erreur', "Impossible d'ajouter le produit");
    } finally {
      setIsSubmitting(false);
    }
  };

  const isValid = name && price && category;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Icon name="ArrowLeft" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          Nouveau produit
        </Text>
        <TouchableOpacity
          style={[styles.saveButton, { opacity: isValid ? 1 : 0.5 }]}
          onPress={handleSubmit}
          disabled={!isValid || isSubmitting}
        >
          <Icon name="Check" size={24} color={Colors.blue[500]} />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <TouchableOpacity style={styles.imageUpload} onPress={pickPhoto}>
          <View
            style={[
              styles.uploadBox,
              { backgroundColor: Colors.blue[100], borderColor: Colors.blue[500] },
            ]}
          >
            <Icon name="Camera" size={40} color={Colors.blue[500]} />
            <Text style={[styles.uploadText, { color: Colors.blue[500] }]}>
              {photoUri ? 'Photo sélectionnée' : 'Ajouter une photo'}
            </Text>
          </View>
        </TouchableOpacity>

        <View style={styles.section}>
          <Text style={[styles.label, { color: colors.text }]}>
            Nom du produit *
          </Text>
          <TextInput
            style={[
              styles.input,
              { backgroundColor: colors.input, borderColor: colors.border, color: colors.text },
            ]}
            placeholder="Ex: Poulet braisé"
            placeholderTextColor={colors.textMuted}
            value={name}
            onChangeText={setName}
          />
        </View>

        <View style={styles.section}>
          <Text style={[styles.label, { color: colors.text }]}>
            Description
          </Text>
          <TextInput
            style={[
              styles.textArea,
              { backgroundColor: colors.input, borderColor: colors.border, color: colors.text },
            ]}
            placeholder="Décrivez votre produit..."
            placeholderTextColor={colors.textMuted}
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={3}
          />
        </View>

        <View style={styles.row}>
          <View style={[styles.section, { flex: 1 }]}>
            <Text style={[styles.label, { color: colors.text }]}>
              Prix (FCFA) *
            </Text>
            <TextInput
              style={[
                styles.input,
                { backgroundColor: colors.input, borderColor: colors.border, color: colors.text },
              ]}
              placeholder="5000"
              placeholderTextColor={colors.textMuted}
              value={price}
              onChangeText={setPrice}
              keyboardType="numeric"
            />
          </View>
          <View style={[styles.section, { flex: 1 }]}>
            <Text style={[styles.label, { color: colors.text }]}>
              Temps de prep. (min)
            </Text>
            <TextInput
              style={[
                styles.input,
                { backgroundColor: colors.input, borderColor: colors.border, color: colors.text },
              ]}
              placeholder="15"
              placeholderTextColor={colors.textMuted}
              value={preparationTime}
              onChangeText={setPreparationTime}
              keyboardType="numeric"
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.label, { color: colors.text }]}>
            Catégorie *
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoriesContainer}
          >
            {categories.map((cat) => (
              <TouchableOpacity
                key={cat}
                style={[
                  styles.categoryChip,
                  {
                    backgroundColor: category === cat ? Colors.blue[500] : colors.card,
                    borderColor: colors.border,
                  },
                ]}
                onPress={() => setCategory(cat)}
              >
                <Text
                  style={[
                    styles.categoryText,
                    { color: category === cat ? '#FFFFFF' : colors.text },
                  ]}
                >
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View style={styles.section}>
          <View style={styles.switchRow}>
            <Text style={[styles.label, { color: colors.text }]}>
              Disponible
            </Text>
            <Switch
              value={isAvailable}
              onValueChange={setIsAvailable}
              trackColor={{ false: colors.border, true: Colors.green[500] }}
              thumbColor="#FFFFFF"
            />
          </View>
          <View style={styles.switchRow}>
            <Text style={[styles.label, { color: colors.text }]}>
              Produit en vedette
            </Text>
            <Switch
              value={isFeatured}
              onValueChange={setIsFeatured}
              trackColor={{ false: colors.border, true: Colors.systemGray[500] }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.optionsHeader}>
            <Text style={[styles.label, { color: colors.text }]}>
              Options (suppléments)
            </Text>
            <TouchableOpacity
              style={[styles.addOptionBtn, { backgroundColor: Colors.blue[500] }]}
              onPress={handleAddOption}
            >
              <Icon name="Plus" size={16} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          {options.map((option, optionIndex) => (
            <View
              key={option.id}
              style={[styles.optionCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              <View style={styles.optionHeader}>
                <TextInput
                  style={[
                    styles.optionNameInput,
                    { backgroundColor: colors.input, borderColor: colors.border, color: colors.text },
                  ]}
                  placeholder="Nom de l'option"
                  placeholderTextColor={colors.textMuted}
                  value={option.name}
                  onChangeText={(text) =>
                    handleUpdateOption(optionIndex, { name: text })
                  }
                />
                <TouchableOpacity
                  style={styles.removeBtn}
                  onPress={() => handleRemoveOption(optionIndex)}
                >
                  <Icon name="X" size={20} color="#EF4444" />
                </TouchableOpacity>
              </View>

              <View style={styles.optionSwitches}>
                <View style={styles.switchRow}>
                  <Text style={[styles.switchLabel, { color: colors.textSecondary }]}>
                    Requis
                  </Text>
                  <Switch
                    value={option.required}
                    onValueChange={(value) =>
                      handleUpdateOption(optionIndex, { required: value })
                    }
                    trackColor={{ false: colors.border, true: Colors.blue[500] }}
                    thumbColor="#FFFFFF"
                  />
                </View>
                <View style={styles.switchRow}>
                  <Text style={[styles.switchLabel, { color: colors.textSecondary }]}>
                    Multiple
                  </Text>
                  <Switch
                    value={option.multiple}
                    onValueChange={(value) =>
                      handleUpdateOption(optionIndex, { multiple: value })
                    }
                    trackColor={{ false: colors.border, true: Colors.blue[500] }}
                    thumbColor="#FFFFFF"
                  />
                </View>
              </View>

              <Text style={[styles.choicesLabel, { color: colors.textSecondary }]}>
                Choix:
              </Text>
              {option.choices.map((choice, choiceIndex) => (
                <View key={choice.id} style={styles.choiceRow}>
                  <TextInput
                    style={[
                      styles.choiceInput,
                      { backgroundColor: colors.input, borderColor: colors.border, color: colors.text },
                    ]}
                    placeholder="Nom du choix"
                    placeholderTextColor={colors.textMuted}
                    value={choice.name}
                    onChangeText={(text) =>
                      handleUpdateChoice(optionIndex, choiceIndex, { name: text })
                    }
                  />
                  <TextInput
                    style={[
                      styles.choicePriceInput,
                      { backgroundColor: colors.input, borderColor: colors.border, color: colors.text },
                    ]}
                    placeholder="Prix"
                    placeholderTextColor={colors.textMuted}
                    value={choice.price ? choice.price.toString() : ''}
                    onChangeText={(text) =>
                      handleUpdateChoice(optionIndex, choiceIndex, { price: text })
                    }
                    keyboardType="numeric"
                  />
                  <TouchableOpacity
                    style={styles.removeChoiceBtn}
                    onPress={() => handleRemoveChoice(optionIndex, choiceIndex)}
                  >
                    <Icon name="X" size={16} color="#EF4444" />
                  </TouchableOpacity>
                </View>
              ))}
              <TouchableOpacity
                style={[styles.addChoiceBtn, { borderColor: Colors.blue[500] }]}
                onPress={() => handleAddChoice(optionIndex)}
              >
                <Icon name="Plus" size={16} color={Colors.blue[500]} />
                <Text style={[styles.addChoiceText, { color: Colors.blue[500] }]}>
                  Ajouter un choix
                </Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
      </ScrollView>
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
  saveButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    padding: 16,
  },
  imageUpload: {
    marginBottom: 24,
  },
  uploadBox: {
    height: 150,
    borderRadius: 16,
    borderWidth: 2,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
  },
  uploadText: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 8,
  },
  section: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
  },
  textArea: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    fontSize: 15,
    textAlignVertical: 'top',
    minHeight: 80,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  categoriesContainer: {
    gap: 8,
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 8,
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '500',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  optionsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  addOptionBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    marginBottom: 12,
  },
  optionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  optionNameInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
  },
  removeBtn: {
    padding: 4,
  },
  optionSwitches: {
    flexDirection: 'row',
    gap: 24,
    marginBottom: 12,
  },
  switchLabel: {
    fontSize: 13,
  },
  choicesLabel: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8,
  },
  choiceRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  choiceInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
  },
  choicePriceInput: {
    width: 80,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
  },
  removeChoiceBtn: {
    padding: 8,
    justifyContent: 'center',
  },
  addChoiceBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    gap: 8,
  },
  addChoiceText: {
    fontSize: 13,
    fontWeight: '600',
  },
});
