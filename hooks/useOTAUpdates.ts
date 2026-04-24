import * as Updates from 'expo-updates';
import { useState, useCallback } from 'react';
import { Alert, Platform } from 'react-native';

export interface OTAState {
  isChecking: boolean;
  isDownloading: boolean;
  hasUpdate: boolean;
  error: string | null;
}

export function useOTAUpdates() {
  const [state, setState] = useState<OTAState>({
    isChecking: true,
    isDownloading: false,
    hasUpdate: false,
    error: null,
  });

  const checkAndDownload = useCallback(async () => {
    if (Platform.OS === 'web') {
      setState({ isChecking: false, isDownloading: false, hasUpdate: false, error: null });
      return;
    }

    try {
      setState(s => ({ ...s, isChecking: true, error: null }));

      const update = await Updates.checkForUpdateAsync();

      if (update.isAvailable) {
        setState(s => ({ ...s, hasUpdate: true, isDownloading: true }));
        await Updates.fetchUpdateAsync();
        setState(s => ({ ...s, isDownloading: false, hasUpdate: true }));
        
        Alert.alert(
          '✅ Mise à jour disponible',
          'Version mise à jour téléchargée. Redémarrez pour appliquer les changements.',
          [
            { text: 'Plus tard', style: 'cancel' },
            { text: 'Redémarrer maintenant', onPress: () => Updates.reloadAsync() }
          ]
        );
      }
    } catch (error: any) {
      console.log('OTA check failed (expected offline):', error);
    } finally {
      setState(s => ({ ...s, isChecking: false }));
    }
  }, []);

  useCallback(() => {
    Updates.reloadAsync();
  }, []);

  return {
    ...state,
    checkAndDownload,
  };
}

