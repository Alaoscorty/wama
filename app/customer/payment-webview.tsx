 import React from 'react';
import { WebView } from 'react-native-webview';
import { Modal, ActivityIndicator, View, Text } from 'react-native';

interface PaymentWebViewProps {
  visible: boolean;
  url: string;
  onClose: () => void;
  onSuccess: (transactionId: string) => void;
}

export default function PaymentWebView({ visible, url, onClose, onSuccess }: PaymentWebViewProps) {
  const handleNavigationStateChange = (navState: any) => {
    if (navState.url.includes('success')) {
      const urlObj = new URL(navState.url);
      const transactionId = urlObj.searchParams.get('transaction_id');
      if (transactionId) {
        onSuccess(transactionId);
      }
    } else if (navState.url.includes('cancel')) {
      onClose();
    }
  };

  return (
    <Modal visible={visible} animationType="slide">
      <View style={{ flex: 1 }}>
        <WebView
          source={{ uri: url }}
          onNavigationStateChange={handleNavigationStateChange}
          startInLoadingState
          renderLoading={() => (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
              <ActivityIndicator size="large" />
              <Text>Chargement du paiement...</Text>
            </View>
          )}
        />
      </View>
    </Modal>
  );
}

