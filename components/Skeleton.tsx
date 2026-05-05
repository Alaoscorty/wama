import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, View, type ViewStyle } from 'react-native';

type Props = {
  width?: number | string;
  height?: number;
  radius?: number;
  style?: ViewStyle;
};

export function Skeleton({ width = '100%', height = 12, radius = 10, style }: Props) {
  const opacity = useRef(new Animated.Value(0.35)).current;

  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.9, duration: 650, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.35, duration: 650, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ])
    );
    anim.start();
    return () => anim.stop();
  }, [opacity]);

  const baseStyle = useMemo<ViewStyle>(
    () => ({
      width: width as any,
      height,
      borderRadius: radius,
      backgroundColor: '#E5E7EB',
      overflow: 'hidden',
    }),
    [width, height, radius]
  );

  return <Animated.View style={[baseStyle, { opacity }, style]} />;
}

export function SkeletonCard({ style }: { style?: ViewStyle }) {
  return (
    <View style={[{ borderRadius: 16, padding: 12, borderWidth: 1, borderColor: 'rgba(0,0,0,0.06)' }, style]}>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <Skeleton width={80} height={80} radius={12} />
        <View style={{ flex: 1, gap: 8, justifyContent: 'center' }}>
          <Skeleton height={14} width="70%" />
          <Skeleton height={12} width="45%" />
          <Skeleton height={14} width="35%" />
        </View>
      </View>
    </View>
  );
}

