import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Poster } from './Poster';
import { RatingPill } from './ui';
import { colors, fonts, radius } from '../src/theme';
import type { Serie } from '../src/types';
import { episodesLabel, formatScore } from '../src/utils/format';

export function SeriePosterCard({
  serie,
  width = 136,
}: {
  serie: Serie;
  width?: number;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Abrir ${serie.titulo}`}
      onPress={() => router.push(`/serie/${serie.id}`)}
      style={({ pressed }) => [
        { width, opacity: pressed ? 0.85 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] },
      ]}>
      <View style={{ width, height: width * 1.44 }}>
        <Poster uri={serie.caratula} title={serie.titulo} width={width} height={width * 1.44} />
        {serie.puntuacion ? (
          <View style={styles.score}>
            <RatingPill score={serie.puntuacion} compact />
          </View>
        ) : null}
        <LinearGradient
          colors={['rgba(5,7,13,0)', 'rgba(5,7,13,0.05)', 'rgba(5,7,13,0.75)'] as const}
          style={styles.posterShade}
        />
        <View style={styles.posterMeta}>
          <Text style={styles.posterMetaText}>
            {serie.anio ?? '—'} · {serie.episodios} eps
          </Text>
        </View>
      </View>
      <Text numberOfLines={2} style={styles.title}>
        {serie.titulo}
      </Text>
      <Text numberOfLines={1} style={styles.genre}>
        {serie.generos[0] ?? 'Anime'}
      </Text>
    </Pressable>
  );
}

export function SerieGridCard({ serie }: { serie: Serie }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Abrir ${serie.titulo}`}
      onPress={() => router.push(`/serie/${serie.id}`)}
      style={({ pressed }) => [
        styles.gridCard,
        pressed && { opacity: 0.85, transform: [{ scale: 0.985 }] },
      ]}>
      <View style={styles.gridPosterWrap}>
        <Poster uri={serie.caratula} title={serie.titulo} width="100%" borderRadius={16} style={styles.gridPoster} />
        <View style={styles.gridScore}>
          <RatingPill score={serie.puntuacion} compact />
        </View>
        <View style={styles.gridStatus}>
          <View style={styles.gridStatusDot} />
          <Text style={styles.gridStatusText}>{formatScore(serie.puntuacion)}</Text>
        </View>
      </View>
      <Text numberOfLines={1} style={styles.gridTitle}>
        {serie.titulo}
      </Text>
      <Text numberOfLines={1} style={styles.gridMeta}>
        {serie.anio ?? '—'} · {episodesLabel(serie.episodios)}
      </Text>
    </Pressable>
  );
}

export function GenreRow({
  genres,
  active,
  onSelect,
}: {
  genres: string[];
  active: string;
  onSelect: (genre: string) => void;
}) {
  return (
    <View style={styles.genreRow}>
      <Pressable
        onPress={() => onSelect('Todos')}
        style={({ pressed }) => [
          styles.chip,
          active === 'Todos' && styles.chipActive,
          pressed && { opacity: 0.75 },
        ]}>
        <Text style={[styles.chipText, active === 'Todos' && styles.chipTextActive]}>
          Todos
        </Text>
      </Pressable>
      {genres.map((genre) => (
        <Pressable
          key={genre}
          onPress={() => onSelect(genre)}
          style={({ pressed }) => [
            styles.chip,
            active === genre && styles.chipActive,
            pressed && { opacity: 0.75 },
          ]}>
          <Text style={[styles.chipText, active === genre && styles.chipTextActive]}>
            {genre}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

export function GenreTags({ serie, limit = 3 }: { serie: Serie; limit?: number }) {
  return (
    <View style={styles.tagRow}>
      {serie.generos.slice(0, limit).map((genre) => (
        <View key={genre} style={styles.tag}>
          <Text style={styles.tagText}>{genre}</Text>
        </View>
      ))}
    </View>
  );
}

export function MetaRow({ serie }: { serie: Serie }) {
  return (
    <View style={styles.metaRow}>
      <Ionicons name="calendar-outline" size={13} color={colors.muted} />
      <Text style={styles.metaText}>{serie.anio ?? '—'}</Text>
      <View style={styles.metaDot} />
      <Ionicons name="albums-outline" size={13} color={colors.muted} />
      <Text style={styles.metaText}>{serie.episodios} episodios</Text>
      {serie.estado ? (
        <>
          <View style={styles.metaDot} />
          <Text style={styles.metaText}>{serie.estado}</Text>
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  score: { position: 'absolute', top: 8, right: 8 },
  posterShade: { ...StyleSheet.absoluteFill, borderRadius: radius.lg },
  posterMeta: {
    position: 'absolute',
    left: 10,
    bottom: 8,
    right: 10,
  },
  posterMetaText: {
    fontFamily: fonts.medium,
    fontSize: 10.5,
    color: 'rgba(255,255,255,0.82)',
  },
  title: {
    fontFamily: fonts.semibold,
    fontSize: 13.5,
    lineHeight: 18,
    color: colors.text,
    marginTop: 9,
  },
  genre: {
    fontFamily: fonts.regular,
    fontSize: 11.5,
    color: colors.faint,
    marginTop: 3,
  },
  gridCard: { flex: 1 },
  gridPosterWrap: {
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: colors.surfaceAlt,
  },
  gridPoster: { aspectRatio: 0.69, height: undefined },
  gridScore: { position: 'absolute', top: 8, left: 8 },
  gridStatus: {
    position: 'absolute',
    right: 8,
    bottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  gridStatusDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.primary,
  },
  gridStatusText: {
    fontFamily: fonts.semibold,
    fontSize: 10.5,
    color: 'rgba(255,255,255,0.85)',
  },
  gridTitle: {
    fontFamily: fonts.semibold,
    fontSize: 14.5,
    color: colors.text,
    marginTop: 10,
  },
  gridMeta: {
    fontFamily: fonts.regular,
    fontSize: 11.5,
    color: colors.faint,
    marginTop: 3,
  },
  genreRow: { flexDirection: 'row', flexWrap: 'nowrap', gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.full,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: {
    backgroundColor: colors.primarySoft,
    borderColor: 'rgba(62,232,242,0.45)',
  },
  chipText: {
    fontFamily: fonts.medium,
    fontSize: 12.5,
    color: colors.muted,
  },
  chipTextActive: { color: colors.primary },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tag: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radius.full,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  tagText: {
    fontFamily: fonts.medium,
    fontSize: 10.5,
    color: colors.muted,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  metaText: {
    fontFamily: fonts.medium,
    fontSize: 12,
    color: colors.muted,
  },
  metaDot: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.faint,
    marginHorizontal: 2,
  },
});
