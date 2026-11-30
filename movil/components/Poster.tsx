import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useState } from 'react';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';

import { colors, fonts, radius } from '../src/theme';
import { initials } from '../src/utils/format';

export function Poster({
  uri,
  title,
  width,
  height,
  borderRadius = radius.lg,
  style,
}: {
  uri?: string;
  title: string;
  width?: number | `${number}%`;
  height?: number;
  borderRadius?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <View
      style={[
        styles.frame,
        { width, height, borderRadius },
        style,
      ]}>
      {uri && !failed ? (
        <Image
          source={{ uri }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={280}
          cachePolicy="memory-disk"
          accessibilityLabel={`Portada de ${title}`}
          onError={() => setFailed(true)}
        />
      ) : (
        <LinearGradient
          colors={['#162236', '#0B1220']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.fallback}>
          <Text style={styles.fallbackText}>{initials(title)}</Text>
        </LinearGradient>
      )}
      <View style={[styles.border, { borderRadius }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    overflow: 'hidden',
    backgroundColor: colors.surfaceAlt,
  },
  fallback: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fallbackText: {
    fontFamily: fonts.bold,
    fontSize: 26,
    color: 'rgba(255,255,255,0.35)',
    letterSpacing: 1,
  },
  border: {
    ...StyleSheet.absoluteFill,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
});
