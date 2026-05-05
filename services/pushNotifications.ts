import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { arrayRemove, arrayUnion, doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db } from './firebase';

const PUSH_TOKEN_STORAGE_KEY = 'expoPushToken';
const CHANNEL_ID = 'default';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

const saveStoredPushToken = async (token: string) => {
  try {
    await AsyncStorage.setItem(PUSH_TOKEN_STORAGE_KEY, token);
  } catch {}
};

const getStoredPushToken = async (): Promise<string | null> => {
  try {
    return await AsyncStorage.getItem(PUSH_TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
};

const removeStoredPushToken = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(PUSH_TOKEN_STORAGE_KEY);
  } catch {}
};

export const initializePushNotifications = async (): Promise<void> => {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: 'default',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FF231F7C',
    });
  }
};

export const getExpoPushToken = async (): Promise<string | null> => {
  if (Platform.OS === 'web') return null;

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    return null;
  }

  const tokenData = await Notifications.getExpoPushTokenAsync();
  const token = tokenData.data;
  if (typeof token !== 'string') return null;

  await saveStoredPushToken(token);
  return token;
};

export const registerUserPushToken = async (userId: string): Promise<string | null> => {
  if (!db) return null;
  const token = await getExpoPushToken();
  if (!token) return null;

  const userRef = doc(db, 'users', userId);
  await setDoc(
    userRef,
    {
      notificationTokens: arrayUnion(token),
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );

  return token;
};

export const unregisterUserPushToken = async (userId: string, token?: string): Promise<void> => {
  if (!db) return;

  const tokenToRemove = token ?? (await getStoredPushToken());
  if (!tokenToRemove) return;

  const userRef = doc(db, 'users', userId);
  await setDoc(
    userRef,
    {
      notificationTokens: arrayRemove(tokenToRemove),
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );

  await removeStoredPushToken();
};

export const addNotificationListeners = (
  onNotification: (notification: Notifications.Notification) => void,
  onResponse: (response: Notifications.NotificationResponse) => void
): (() => void) => {
  const receivedListener = Notifications.addNotificationReceivedListener(onNotification);
  const responseListener = Notifications.addNotificationResponseReceivedListener(onResponse);

  return () => {
    receivedListener.remove();
    responseListener.remove();
  };
};
