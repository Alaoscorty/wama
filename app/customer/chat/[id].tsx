import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTheme } from '@/contexts/ThemeContext';
import { useAuth } from '@/contexts/AuthContext';
import { chatService } from '@/services/chat';
import { conversationsService } from '@/services/conversations';
import { Icon } from '@/components/icons';
import { Colors } from '@/theme';
import type { ChatMessage } from '@/types';
import { ordersService } from '@/services/orders';

export default function CustomerChat() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const orderId = id || '';
  const { colors } = useTheme();
  const { user } = useAuth();

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [text, setText] = useState('');

  useEffect(() => {
    if (!orderId || !user?.id) return;

    let unsub: (() => void) | undefined;
    (async () => {
      const order = await ordersService.getOrderById(orderId);
      const participants = [order?.customerId, order?.driverId, order?.storeId].filter(Boolean) as string[];
      await conversationsService.ensureForOrder(orderId, participants.length ? participants : [user.id]);
      unsub = chatService.subscribeToMessages(orderId, setMessages);
    })().catch((e) => console.warn('Chat init failed:', e));

    return () => unsub?.();
  }, [orderId, user?.id]);

  const send = async () => {
    if (!text.trim() || !user?.id || !orderId) return;
    const content = text.trim();
    setText('');
    try {
      await chatService.sendOrderMessage(orderId, user.id, 'customer', content);
    } catch (e) {
      console.warn('Send message failed:', e);
      setText(content);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Icon name="ArrowLeft" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.text }]}>Chat</Text>
        <View style={{ width: 44 }} />
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <FlatList
          data={messages}
          keyExtractor={(m) => m.id}
          contentContainerStyle={{ padding: 16, gap: 8 }}
          renderItem={({ item }) => {
            const mine = item.senderId === user?.id;
            return (
              <View
                style={[
                  styles.bubble,
                  {
                    alignSelf: mine ? 'flex-end' : 'flex-start',
                    backgroundColor: mine ? Colors.blue[500] : colors.card,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Text style={{ color: mine ? '#FFF' : colors.text }}>{item.content}</Text>
              </View>
            );
          }}
        />

        <View style={[styles.inputRow, { borderTopColor: colors.border, backgroundColor: colors.background }]}>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="Votre message..."
            placeholderTextColor={colors.textMuted}
            style={[styles.input, { backgroundColor: colors.input, borderColor: colors.border, color: colors.text }]}
          />
          <TouchableOpacity style={[styles.sendBtn, { backgroundColor: Colors.blue[500] }]} onPress={send}>
            <Icon name="Send" size={18} color="#FFF" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16 },
  backBtn: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 18, fontWeight: '800' },
  bubble: { maxWidth: '80%', padding: 12, borderRadius: 14, borderWidth: 1 },
  inputRow: { flexDirection: 'row', gap: 12, padding: 12, borderTopWidth: 1, alignItems: 'center' },
  input: { flex: 1, borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10 },
  sendBtn: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});

