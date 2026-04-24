import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon } from '@/components/icons';
import { useTheme } from '@/contexts/ThemeContext';
import { useCart } from '@/contexts/CartContext';
import { Colors } from '@/theme';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { productsApi } from '@/services/api';
import type { Product, SelectedOption } from '@/types';

export default function ProductDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const { addItem } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [selectedOptions, setSelectedOptions] = useState<SelectedOption[]>([]);
  const [notes, setNotes] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [addedToCart, setAddedToCart] = useState(false);

  useEffect(() => {
    loadProduct();
  }, [id]);

  const loadProduct = async () => {
    setIsLoading(true);
    const data = await productsApi.getById(id);
    setProduct(data);
    setIsLoading(false);
  };

  const handleOptionSelect = (optionId: string, choiceId: string, multiple: boolean) => {
    setSelectedOptions((prev) => {
      const existing = prev.find((o) => o.optionId === optionId);
      
      if (existing) {
        if (multiple) {
          const hasChoice = existing.choiceIds.includes(choiceId);
          return prev.map((o) =>
            o.optionId === optionId
              ? {
                  ...o,
                  choiceIds: hasChoice
                    ? o.choiceIds.filter((id) => id !== choiceId)
                    : [...o.choiceIds, choiceId],
                }
              : o
          );
        } else {
          return prev.map((o) =>
            o.optionId === optionId ? { ...o, choiceIds: [choiceId] } : o
          );
        }
      } else {
        return [...prev, { optionId, choiceIds: [choiceId] }];
      }
    });
  };

  const isOptionSelected = (optionId: string, choiceId: string) => {
    const option = selectedOptions.find((o) => o.optionId === optionId);
    return option?.choiceIds.includes(choiceId) || false;
  };

  const calculateTotal = () => {
    if (!product) return 0;
    let total = product.price;
    
    product.options?.forEach((option) => {
      const selected = selectedOptions.find((o) => o.optionId === option.id);
      if (selected) {
        selected.choiceIds.forEach((choiceId) => {
          const choice = option.choices.find((c) => c.id === choiceId);
          if (choice) total += choice.price;
        });
      }
    });
    
    return total * quantity;
  };

  const handleAddToCart = () => {
    if (!product) return;
    
    addItem(product, quantity, selectedOptions, notes);
    setAddedToCart(true);
    setTimeout(() => {
      setAddedToCart(false);
      router.back();
    }, 1500);
  };

  if (isLoading || !product) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.loadingContainer}>
          <Text style={{ color: colors.text }}>Chargement...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: Colors.blue[500] }]}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Icon name="ArrowLeft" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.headerBtn}>
            <Icon name="Heart" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerBtn}>
            <Icon name="Share2" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={[styles.productImage, { backgroundColor: Colors.blue[100] }]}>
          <Icon name="ShoppingBag" size={80} color={Colors.blue[500]} />
        </View>

        <View style={styles.content}>
          <View style={styles.titleRow}>
            <View style={styles.titleSection}>
              <Text style={[styles.productName, { color: colors.text }]}>
                {product.name}
              </Text>
              <View style={styles.ratingRow}>
                <Icon name="Star" size={16} fill={Colors.systemGray[500]} color={Colors.systemGray[500]} />
                <Text style={[styles.rating, { color: colors.text }]}>
                  {product.rating}
                </Text>
                <Text style={[styles.reviews, { color: colors.textSecondary }]}>
                  ({product.reviewCount} avis)
                </Text>
              </View>
            </View>
            <Text style={[styles.price, { color: Colors.blue[500] }]}>
              {product.price.toLocaleString()} FCFA
            </Text>
          </View>

          <Text style={[styles.description, { color: colors.textSecondary }]}>
            {product.description}
          </Text>

          {product.options?.map((option) => (
            <View key={option.id} style={styles.optionSection}>
              <View style={styles.optionHeader}>
                <Text style={[styles.optionName, { color: colors.text }]}>
                  {option.name}
                </Text>
                {option.required && (
                  <Text style={styles.requiredBadge}>Requis</Text>
                )}
              </View>
              <View style={styles.choicesContainer}>
                {option.choices.map((choice) => (
                  <TouchableOpacity
                    key={choice.id}
                    style={[
                      styles.choiceButton,
                      {
                        backgroundColor: isOptionSelected(option.id, choice.id)
                          ? Colors.blue[500]
                          : colors.card,
                        borderColor: colors.border,
                      },
                    ]}
                    onPress={() => handleOptionSelect(option.id, choice.id, option.multiple)}
                  >
                    <Text
                      style={[
                        styles.choiceName,
                        {
                          color: isOptionSelected(option.id, choice.id)
                            ? '#FFFFFF'
                            : colors.text,
                        },
                      ]}
                    >
                      {choice.name}
                    </Text>
                    {choice.price > 0 && (
                      <Text
                        style={[
                          styles.choicePrice,
                          {
                            color: isOptionSelected(option.id, choice.id)
                              ? 'rgba(255,255,255,0.8)'
                              : colors.textSecondary,
                          },
                        ]}
                      >
                        +{choice.price.toLocaleString()} FCFA
                      </Text>
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          ))}

          <View style={styles.notesSection}>
            <Text style={[styles.notesLabel, { color: colors.text }]}>
              Instructions spéciales
            </Text>
            <TextInput
              style={[
                styles.notesInput,
                {
                  backgroundColor: colors.input,
                  borderColor: colors.border,
                  color: colors.text,
                },
              ]}
              placeholder="Ex: Sans piment, bien cuit..."
              placeholderTextColor={colors.textMuted}
              value={notes}
              onChangeText={setNotes}
              multiline
              numberOfLines={3}
            />
          </View>
        </View>
      </ScrollView>

      <View style={[styles.footer, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.quantitySection}>
          <TouchableOpacity
            style={[styles.quantityBtn, { backgroundColor: colors.input }]}
            onPress={() => setQuantity(Math.max(1, quantity - 1))}
          >
            <Icon name="Minus" size={20} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.quantity, { color: colors.text }]}>{quantity}</Text>
          <TouchableOpacity
            style={[styles.quantityBtn, { backgroundColor: colors.input }]}
            onPress={() => setQuantity(quantity + 1)}
          >
            <Icon name="Plus" size={20} color={colors.text} />
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={[
            styles.addButton,
            {
              backgroundColor: addedToCart ? Colors.green[500] : Colors.blue[500],
            },
          ]}
          onPress={handleAddToCart}
          disabled={addedToCart}
        >
          {addedToCart ? (
            <>
              <Icon name="Check" size={20} color="#FFFFFF" />
              <Text style={styles.addButtonText}>Ajouté !</Text>
            </>
          ) : (
            <>
              <Icon name="ShoppingBag" size={20} color="#FFFFFF" />
              <Text style={styles.addButtonText}>
                Ajouter • {calculateTotal().toLocaleString()} FCFA
              </Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 12,
  },
  headerBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  productImage: {
    height: 250,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    padding: 20,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  titleSection: {
    flex: 1,
  },
  productName: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 8,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  rating: {
    fontSize: 14,
    fontWeight: '600',
  },
  reviews: {
    fontSize: 13,
  },
  price: {
    fontSize: 20,
    fontWeight: '700',
  },
  description: {
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 24,
  },
  optionSection: {
    marginBottom: 20,
  },
  optionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  optionName: {
    fontSize: 16,
    fontWeight: '600',
  },
  requiredBadge: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.blue[500],
    backgroundColor: `${Colors.blue[500]}20`,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  choicesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  choiceButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  choiceName: {
    fontSize: 14,
    fontWeight: '500',
  },
  choicePrice: {
    fontSize: 12,
    marginTop: 2,
  },
  notesSection: {
    marginTop: 8,
  },
  notesLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  notesInput: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    fontSize: 14,
    textAlignVertical: 'top',
    minHeight: 80,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderTopWidth: 1,
    gap: 16,
  },
  quantitySection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  quantityBtn: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantity: {
    fontSize: 18,
    fontWeight: '600',
    minWidth: 30,
    textAlign: 'center',
  },
  addButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
