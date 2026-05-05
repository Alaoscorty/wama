import * as ImagePicker from 'expo-image-picker';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from './firebase';
import { Platform } from 'react-native';

const uploadImageFromUri = async (path: string, uri: string): Promise<string> => {
  if (!storage) {
    throw new Error('Firebase storage not configured');
  }
  const response = await fetch(uri);
  const blob = await response.blob();
  const photoRef = ref(storage, path);
  await uploadBytes(photoRef, blob);
  return await getDownloadURL(photoRef);
};

export const uploadProfilePhoto = async (userId: string): Promise<string> => {
  if (Platform.OS === 'web') {
    throw new Error('Image upload not supported on web platform');
  }
  
  const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (status !== 'granted') {
    throw new Error('Permission refusée');
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.8,
  });

  if (result.canceled || !result.assets?.[0]) {
    throw new Error('Aucune image sélectionnée');
  }

  const asset = result.assets[0];
  return await uploadImageFromUri(`profiles/${userId}.jpg`, asset.uri);
};

export const uploadProductPhoto = async (productId: string): Promise<string> => {
  if (Platform.OS === 'web') {
    throw new Error('Image upload not supported on web platform');
  }
  
  const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (status !== 'granted') {
    throw new Error('Permission refusée');
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.8,
  });

  if (result.canceled || !result.assets?.[0]) {
    throw new Error('Aucune image sélectionnée');
  }

  const asset = result.assets[0];
  return await uploadImageFromUri(`products/${productId}.jpg`, asset.uri);
};

export const uploadProductPhotoFromUri = async (productId: string, uri: string): Promise<string> => {
  return await uploadImageFromUri(`products/${productId}.jpg`, uri);
};

export const uploadCustomRequestPhotoFromUri = async (
  orderId: string,
  index: number,
  uri: string
): Promise<string> => {
  return await uploadImageFromUri(`customRequests/${orderId}/${index}.jpg`, uri);
};
