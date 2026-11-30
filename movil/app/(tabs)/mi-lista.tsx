import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ContinueCard } from '../../components/ContinueCard';
import { SerieGridCard } from '../../components/SerieCard';
import { EmptyState, SectionHeader } from '../../components/ui';
import { useApp } from '../../src/store/AppContext';
import { colors, fonts, radius, shadow } from '../../src/theme';

export default function LibraryScreen() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { favoriteSeries, continueWatching, stats, toggleFavorite } = useApp();

  const contentWidth = Math.min(width, 620);
  const cardWidth = (contentWidth - 40 - 14) / 2;

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={{
        paddingTop: insets.top + 10,
        paddingBottom: 140,
        alignItems: contentWidth === width ? undefined : 'center',
      }}
      showsVerticalScrollIndicator={false}>
      <View style={[styles.content, { width: contentWidth }]}>
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={styles.eyebrow}>Tu colección</Text>
            <Text style={styles.title}>Mi lista</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Explorar catálogo"
            onPress={() => router.push('/explorar')}
            style={({ pressed }) => [styles.addButton, pressed && { opacity: 0.7 }]}>
            <Ionicons name="add" size={22} color={colors.bg} />
          </Pressable>
        </View>

        <Text style={styles.subtitle}>
          {stats.series} {stats.series === 1 ? 'serie guardada' : 'series guardadas'} ·{' '}
          {stats.chapters} {stats.chapters === 1 ? 'capítulo visto' : 'capítulos vistos'}
        </Text>

        <LinearGradient
          colors={['rgba(62,232,242,0.15)', 'rgba(139,92,246,0.16)'] as const}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.statsCard}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{stats.series}</Text>
            <Text style={styles.statLabel}>En mi lista</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statValue}>{stats.chapters}</Text>
            <Text style={styles.statLabel}>Capítulos vistos</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statValue}>{continueWatching.length}</Text>
            <Text style={styles.statLabel}>Por continuar</Text>
          </View>
        </LinearGradient>

        {favoriteSeries.length === 0 ? (
          <EmptyState
            icon="bookmark-outline"
            title="Tu lista está vacía"
            message="Guarda tus animes favoritos para tenerlos siempre a mano y retomarlos cuando quieras."
            actionLabel="Explorar catálogo"
            onAction={() => router.push('/explorar')}
          />
        ) : (
          <>
            {continueWatching.length > 0 ? (
              <View style={styles.section}>
                <SectionHeader title="Continuar viendo" eyebrow="Progreso guardado" />
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.continueRow}>
                  {continueWatching.map(({ serie, progress }) => (
                    <ContinueCard key={serie.id} serie={serie} progress={progress} />
                  ))}
                </ScrollView>
              </View>
            ) : null}

            <View style={styles.section}>
              <SectionHeader title="Guardadas" eyebrow="Tus favoritas" />
              <View style={styles.grid}>
                {favoriteSeries.map((serie) => (
                  <View key={serie.id} style={{ width: cardWidth }}>
                    <SerieGridCard serie={serie} />
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Quitar ${serie.titulo} de mi lista`}
                      onPress={() => toggleFavorite(serie.id)}
                      style={({ pressed }) => [
                        styles.remove,
                        shadow.card,
                        pressed && { opacity: 0.7 },
                      ]}>
                      <Ionicons name="close" size={14} color={colors.text} />
                    </Pressable>
                  </View>
                ))}
              </View>
            </View>
          </>
        )}

        <View style={styles.note}>
          <Ionicons name="lock-closed-outline" size={14} color={colors.faint} />
          <Text style={styles.noteText}>
            Tu lista y tu progreso se guardan solo en este dispositivo.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: 20 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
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
  addButton: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.glow,
  },
  subtitle: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.muted,
    marginTop: 10,
  },
  statsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 22,
    paddingVertical: 18,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: 'rgba(62,232,242,0.18)',
  },
  stat: { flex: 1, alignItems: 'center', gap: 3 },
  statValue: {
    fontFamily: fonts.bold,
    fontSize: 24,
    letterSpacing: -0.8,
    color: colors.text,
  },
  statLabel: {
    fontFamily: fonts.medium,
    fontSize: 10,
    color: colors.muted,
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  section: { marginTop: 32 },
  continueRow: { paddingRight: 20, gap: 12 },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
    marginTop: 4,
  },
  remove: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(5,7,13,0.82)',
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  note: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    marginTop: 34,
  },
  noteText: {
    fontFamily: fonts.regular,
    fontSize: 10.5,
    color: colors.faint,
  },
});
