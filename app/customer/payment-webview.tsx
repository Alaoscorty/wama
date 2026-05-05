import React from 'react';
import { WebView } from 'react-native-webview';
import { Modal, ActivityIndicator, View, Text, Alert } from 'react-native';

interface PaymentWebViewProps {
  visible: boolean;
  url: string;
  onClose: () => void;
  onSuccess: (transactionId: string) => void;
}

const FEDAPAY_DOMAIN = 'fedapay.com';

function isValidTransactionId(id: string | null): id is string {
  return !!id && /^[a-zA-Z0-9_-]+$/.test(id);
}

export default function PaymentWebView({ visible, url, onClose, onSuccess }: PaymentWebViewProps) {
  const handleNavigationStateChange = (navState: any) => {
    const currentUrl = navState.url;

    // 🛡️ Sécurité : vérifier que l'URL provient bien de FedaPay
    let hostname = '';
    try {
      hostname = new URL(currentUrl).hostname;
    } catch {
      return; // URL invalide, ignorer
    }

    if (!hostname || !hostname.includes(FEDAPAY_DOMAIN)) {
      return; // Ne traiter que les URLs FedaPay
    }

    if (currentUrl.includes('success')) {
      const urlObj = new URL(currentUrl);
      const transactionId = urlObj.searchParams.get('transaction_id');
      if (isValidTransactionId(transactionId)) {
        onSuccess(transactionId);
      } else {
        Alert.alert('Erreur', 'Transaction invalide détectée.');
        onClose();
      }
    } else if (currentUrl.includes('cancel')) {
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

