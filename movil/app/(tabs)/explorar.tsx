import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GenreRow, SerieGridCard } from '../../components/SerieCard';
import { EmptyState } from '../../components/ui';
import { useApp } from '../../src/store/AppContext';
import { colors, fonts, radius } from '../../src/theme';
import type { Serie } from '../../src/types';

type SortKey = 'valoradas' | 'recientes' | 'az';

const SORTS: { key: SortKey; label: string }[] = [
  { key: 'valoradas', label: 'Mejor valoradas' },
  { key: 'recientes', label: 'Más recientes' },
  { key: 'az', label: 'A - Z' },
];

const normalize = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

export default function ExploreScreen() {
  const insets = useSafeAreaInsets();
  const { series } = useApp();
  const [query, setQuery] = useState('');
  const [genre, setGenre] = useState('Todos');
  const [sort, setSort] = useState<SortKey>('valoradas');

  const genres = useMemo(() => {
    const counter = new Map<string, number>();
    series.forEach((serie) =>
      serie.generos.forEach((item) => counter.set(item, (counter.get(item) ?? 0) + 1))
    );

    return [...counter.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 14)
      .map(([item]) => item);
  }, [series]);

  const results = useMemo(() => {
    const clean = normalize(query.trim());

    const filtered = series.filter((serie) => {
      const matchesGenre = genre === 'Todos' || serie.generos.includes(genre);
      if (!matchesGenre) return false;
      if (!clean) return true;

      const haystack = normalize(
        `${serie.titulo} ${serie.tituloOriginal ?? ''} ${serie.generos.join(' ')}`
      );
      return haystack.includes(clean);
    });

    return filtered.sort((a, b) => {
      if (sort === 'recientes') return (b.anio ?? 0) - (a.anio ?? 0);
      if (sort === 'az') return a.titulo.localeCompare(b.titulo);
      return (b.puntuacion ?? 0) - (a.puntuacion ?? 0);
    });
  }, [series, query, genre, sort]);

  const openRandom = () => {
    if (series.length === 0) return;
    const pick = series[Math.floor(Math.random() * series.length)];
    router.push(`/serie/${pick.id}`);
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 10 }]}>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.eyebrow}>Catálogo</Text>
          <Text style={styles.title}>Explorar</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Anime aleatorio"
          onPress={openRandom}
          style={({ pressed }) => [styles.random, pressed && { opacity: 0.7 }]}>
          <LinearGradient
            colors={['rgba(62,232,242,0.2)', 'rgba(139,92,246,0.22)'] as const}
            style={styles.randomFill}>
            <Ionicons name="shuffle" size={19} color={colors.primary} />
          </LinearGradient>
        </Pressable>
      </View>

      <View style={styles.searchWrap}>
        <Ionicons name="search" size={18} color={colors.faint} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Busca por título o género…"
          placeholderTextColor={colors.faint}
          style={styles.input}
          autoCorrect={false}
          returnKeyType="search"
          selectionColor={colors.primary}
        />
        {query.length > 0 ? (
          <Pressable
            onPress={() => setQuery('')}
            hitSlop={10}
            accessibilityLabel="Borrar búsqueda">
            <Ionicons name="close-circle" size={18} color={colors.faint} />
          </Pressable>
        ) : null}
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.genreScrollWrap}
        contentContainerStyle={styles.genreScroll}>
        <GenreRow genres={genres} active={genre} onSelect={setGenre} />
      </ScrollView>

      <View style={styles.sortRow}>
        {SORTS.map((option) => {
          const active = sort === option.key;
          return (
            <Pressable
              key={option.key}
              onPress={() => setSort(option.key)}
              style={({ pressed }) => [
                styles.sortChip,
                active && styles.sortChipActive,
                pressed && { opacity: 0.7 },
              ]}>
              <Text style={[styles.sortText, active && styles.sortTextActive]}>
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.countRow}>
        <Text style={styles.count}>
          {results.length} {results.length === 1 ? 'serie' : 'series'}
        </Text>
        <View style={styles.countLine} />
      </View>

      <FlatList<Serie>
        data={results}
        keyExtractor={(item) => item.id}
        style={{ flex: 1 }}
        numColumns={2}
        showsVerticalScrollIndicator={false}
        columnWrapperStyle={styles.column}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingBottom: 130,
          paddingTop: 4,
        }}
        ItemSeparatorComponent={() => <View style={{ height: 22 }} />}
        renderItem={({ item }) => <SerieGridCard serie={item} />}
        ListEmptyComponent={
          <EmptyState
            icon="search-outline"
            title="Sin resultados"
            message={`No encontramos series para "${query.trim()}". Prueba con otro título o cambia el género.`}
          />
        }
        keyboardShouldPersistTaps="handled"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    gap: 12,
  },
  eyebrow: {
    fontFamily: fonts.semibold,
    fontSize: 10.5,
    letterSpacing: 1.8,
    textTransform: 'uppercase',
    color: colors.primary,
    marginBottom: 4,
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: 30,
    letterSpacing: -1,
    color: colors.text,
  },
  random: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(62,232,242,0.24)',
  },
  randomFill: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  searchWrap: {
    marginTop: 18,
    marginHorizontal: 20,
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  input: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.text,
    paddingVertical: 0,
  },
  genreScrollWrap: { flexGrow: 0, flexShrink: 0 },
  genreScroll: { paddingHorizontal: 20, paddingTop: 16 },
  sortRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 20,
    marginTop: 14,
  },
  sortChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radius.full,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1,
    borderColor: colors.border,
  },
  sortChipActive: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderColor: colors.borderStrong,
  },
  sortText: {
    fontFamily: fonts.medium,
    fontSize: 11,
    color: colors.faint,
  },
  sortTextActive: { color: colors.text },
  countRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    marginTop: 18,
    marginBottom: 14,
  },
  count: {
    fontFamily: fonts.medium,
    fontSize: 11,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: colors.faint,
  },
  countLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
  column: { gap: 14 },
});
