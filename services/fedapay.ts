import type { PaymentMethod } from '@/types';
import { functions, isFirebaseConfigured } from './firebase';

const FEDAPAY_PUBLIC_KEY = 'pk_live_i9VnRnxaLnJ9mwBRODBwBvKx';
const FEDAPAY_BASE_URL = 'https://checkout.fedapay.com';

export interface FedaPayTransaction {
  id: string;
  amount: number;
  currency: string;
  customer: {
    email: string;
    firstname: string;
    lastname: string;
  };
  description: string;
  reference: string;
  callback_url: string;
  items?: Array<{
    name: string;
    quantity: number;
    unit_price: number;
  }>;
}

export const fedaPayService = {
  createCheckoutUrl: (transaction: FedaPayTransaction): string => {
    const params = new URLSearchParams({
      public_key: FEDAPAY_PUBLIC_KEY,
      amount: transaction.amount.toString(),
      currency: transaction.currency,
      customer: JSON.stringify(transaction.customer),
      description: transaction.description,
      reference: transaction.reference,
      callback_url: transaction.callback_url,
    });

    if (transaction.items) {
      params.append('items', JSON.stringify(transaction.items));
    }

    return `${FEDAPAY_BASE_URL}?${params.toString()}`;
  },

  confirmPayment: async (reference: string): Promise<boolean> => {
    if (!isFirebaseConfigured() || !functions) {
      console.warn('Firebase functions not configured; cannot verify payment');
      return false;
    }
    const { httpsCallable } = await import('firebase/functions');
    const callable = httpsCallable(functions, 'verifyFedaPayTransaction');
    const res = await callable({ transactionId: reference });
    const data: any = res.data;
    return !!data?.ok;
  },
};

// Hook pour WebView checkout
export const useFedaPayCheckout = (onSuccess: (transactionId: string) => void, onCancel: () => void) => {
  const handleNavigationStateChange = (navState: any) => {
    const url = navState.url;
    if (url.includes('success')) {
      // Extraire transaction ID de URL callback
      const transactionId = new URL(url).searchParams.get('transaction_id');
      if (transactionId) {
        onSuccess(transactionId || '');
      }
    } else if (url.includes('cancel')) {
      onCancel();
    }
  };

  return { handleNavigationStateChange };
};

