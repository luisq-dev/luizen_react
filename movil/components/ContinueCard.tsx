import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ProgressBar } from './ui';
import { colors, fonts, radius } from '../src/theme';
import type { Serie, WatchProgress } from '../src/types';

export function ContinueCard({
  serie,
  progress,
}: {
  serie: Serie;
  progress: WatchProgress;
}) {
  const ratio = Math.min(1, Math.max(0.02, progress.chapter / Math.max(serie.episodios, 1)));

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Continuar ${serie.titulo}, capítulo ${progress.chapter}`}
      onPress={() => router.push(`/ver/${serie.id}/${progress.chapter}`)}
      style={({ pressed }) => [
        styles.card,
        pressed && { opacity: 0.88, transform: [{ scale: 0.99 }] },
      ]}>
      <View style={styles.thumb}>
        <Image
          source={{ uri: serie.banner || serie.caratula }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={250}
          cachePolicy="memory-disk"
        />
        <LinearGradient
          colors={['rgba(5,7,13,0)', 'rgba(5,7,13,0.85)'] as const}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.play}>
          <Ionicons name="play" size={16} color="#04121A" />
        </View>
        <Text style={styles.chapter}>Cap. {progress.chapter}</Text>
      </View>
      <View style={styles.info}>
        <Text numberOfLines={1} style={styles.title}>
          {serie.titulo}
        </Text>
        <View style={styles.progressRow}>
          <View style={{ flex: 1 }}>
            <ProgressBar value={ratio} />
          </View>
          <Text style={styles.percent}>{Math.round(ratio * 100)}%</Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 230,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  thumb: {
    height: 128,
    backgroundColor: colors.surfaceAlt,
    justifyContent: 'flex-end',
  },
  play: {
    position: 'absolute',
    left: 12,
    bottom: 12,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chapter: {
    position: 'absolute',
    right: 12,
    bottom: 14,
    fontFamily: fonts.semibold,
    fontSize: 11,
    color: 'rgba(255,255,255,0.8)',
  },
  info: { padding: 12, gap: 9 },
  title: {
    fontFamily: fonts.semibold,
    fontSize: 14,
    color: colors.text,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  percent: {
    fontFamily: fonts.medium,
    fontSize: 10.5,
    color: colors.muted,
  },
});
