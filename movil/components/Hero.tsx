import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';

import { GenreTags, MetaRow } from './SerieCard';
import { PrimaryButton, RatingPill } from './ui';
import { colors, fonts, gradients, radius } from '../src/theme';
import type { Serie } from '../src/types';

export function Hero({
  serie,
  favorite,
  onToggleFavorite,
}: {
  serie: Serie;
  favorite: boolean;
  onToggleFavorite: () => void;
}) {
  const [opacity] = useState(() => new Animated.Value(0));
  const [translate] = useState(() => new Animated.Value(18));

  useEffect(() => {
    opacity.setValue(0);
    translate.setValue(18);

    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 550,
        useNativeDriver: true,
      }),
      Animated.timing(translate, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
  }, [serie.id, opacity, translate]);

  return (
    <Animated.View style={{ opacity, transform: [{ translateY: translate }] }}>
      <View style={styles.card}>
        <Image
          source={{ uri: serie.caratula }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          contentPosition="top"
          transition={300}
          cachePolicy="memory-disk"
        />
        <LinearGradient
          colors={gradients.hero}
          locations={[0, 0.48, 1]}
          style={StyleSheet.absoluteFill}
        />
        <LinearGradient
          colors={['rgba(5,7,13,0.72)', 'rgba(5,7,13,0)'] as const}
          style={styles.topShade}
        />

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Ver ficha de ${serie.titulo}`}
          onPress={() => router.push(`/serie/${serie.id}`)}
          style={styles.openArea}
        />

        <View style={styles.topRow}>
          <View style={styles.badge}>
            <View style={styles.badgeDot} />
            <Text style={styles.badgeText}>Serie del día</Text>
          </View>
          <RatingPill score={serie.puntuacion} />
        </View>

        <View style={styles.bottom}>
          <Text style={styles.eyebrow}>Destacado en Luizen</Text>
          <Text numberOfLines={2} style={styles.title}>
            {serie.titulo}
          </Text>
          <MetaRow serie={serie} />
          <GenreTags serie={serie} limit={2} />

          <View style={styles.actions}>
            <PrimaryButton
              label="Ver ahora"
              onPress={() => router.push(`/ver/${serie.id}/1`)}
              style={{ flex: 1 }}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                favorite ? 'Quitar de mi lista' : 'Añadir a mi lista'
              }
              onPress={onToggleFavorite}
              style={({ pressed }) => [
                styles.bookmark,
                favorite && styles.bookmarkActive,
                pressed && { opacity: 0.75 },
              ]}>
              <Ionicons
                name={favorite ? 'bookmark' : 'bookmark-outline'}
                size={21}
                color={favorite ? colors.primary : colors.text}
              />
            </Pressable>
          </View>
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    height: 452,
    marginHorizontal: 20,
    borderRadius: 30,
    overflow: 'hidden',
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.09)',
  },
  topShade: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 110,
  },
  openArea: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '56%',
  },
  topRow: {
    position: 'absolute',
    top: 16,
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radius.full,
    backgroundColor: 'rgba(5,7,13,0.55)',
    borderWidth: 1,
    borderColor: 'rgba(62,232,242,0.3)',
  },
  badgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.primary,
  },
  badgeText: {
    fontFamily: fonts.semibold,
    fontSize: 10,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.primary,
  },
  bottom: {
    position: 'absolute',
    left: 20,
    right: 20,
    bottom: 20,
    gap: 10,
  },
  eyebrow: {
    fontFamily: fonts.semibold,
    fontSize: 10,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: 'rgba(255,255,255,0.55)',
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: 31,
    lineHeight: 33,
    letterSpacing: -1,
    color: colors.text,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 6,
  },
  bookmark: {
    width: 52,
    height: 52,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: colors.border,
  },
  bookmarkActive: {
    backgroundColor: colors.primarySoft,
    borderColor: 'rgba(62,232,242,0.4)',
  },
});
