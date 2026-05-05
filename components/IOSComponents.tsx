import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { BlurView, type BlurTint } from 'expo-blur';
import { useTheme } from '@/contexts/ThemeContext';
import type { Theme } from '@/theme';

interface IOSCardProps {
  children: React.ReactNode;
  style?: any;
  blur?: boolean;
}

export function IOSCard({ children, style, blur = false }: IOSCardProps) {
  const { colors, isDark } = useTheme();
  const blurIntensity = colors.blurIntensity || 'light';

  const content = (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          shadowColor: colors.shadow.split(',')[0],
          shadowOffset: { width: 0, height: Platform.OS === 'ios' ? 2 : 0 },
          shadowOpacity: Platform.OS === 'ios' ? 0.08 : 0,
          shadowRadius: 4,
          elevation: Platform.OS === 'android' ? 2 : 0,
        },
        style,
      ]}
    >
      {children}
    </View>
  );

  if (blur) {
    return (
      <BlurView
        intensity={isDark ? 20 : 10}
        tint={colors.blurTint as BlurTint}
        style={{ borderRadius: colors.cardRadius || 14 }}
      >
        {content}
      </BlurView>
    );
  }

  return content;
}

interface IOSButtonProps {
  title: string;
  onPress: () => void;
  primary?: boolean;
  style?: any;
}

export function IOSButton({ title, onPress, primary = false, style }: IOSButtonProps) {
  const { colors } = useTheme();

  return (
    <TouchableOpacity
      style={[
        styles.button,
        primary && styles.primaryButton,
        {
          backgroundColor: primary ? colors.primary : 'transparent',
          borderColor: primary ? colors.primary : colors.border,
          borderRadius: colors.buttonRadius || 10,
        },
        style,
      ]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <Text
        style={[
          styles.buttonText,
          primary && styles.primaryButtonText,
          { color: primary ? '#FFFFFF' : colors.text },
        ]}
      >
        {title}
      </Text>
    </TouchableOpacity>
  );
}

interface IOSHeaderProps {
  title: string;
  style?: any;
}

export function IOSHeader({ title, style }: IOSHeaderProps) {
  const { colors } = useTheme();

  return (
    <View style={[styles.header, style, { backgroundColor: colors.primary }]}>
      <Text style={styles.headerTitle}>{title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 20,
    marginBottom: 16,
  },
  button: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 8,
  },
  primaryButton: {
    // primary styles handled by theme
  },
  buttonText: {
    fontSize: 17,
    fontWeight: '600',
    textAlign: 'center',
  },
  primaryButtonText: {
    fontWeight: '700',
  },
  header: {
    paddingTop: 16,
    paddingBottom: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 0.5,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  headerTitle: {
    fontSize: 34,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});

export default {
  IOSCard,
  IOSButton,
  IOSHeader,
};

