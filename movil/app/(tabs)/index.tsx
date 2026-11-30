import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useMemo } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ContinueCard } from '../../components/ContinueCard';
import { Hero } from '../../components/Hero';
import { SeriePosterCard } from '../../components/SerieCard';
import { HomeSkeleton } from '../../components/Skeletons';
import { Logo, SectionHeader, StatusDot } from '../../components/ui';
import { useApp } from '../../src/store/AppContext';
import { colors, fonts, radius } from '../../src/theme';

const DAY_INDEX = Math.floor(Date.now() / 86_400_000);

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const {
    series,
    mode,
    bootstrapped,
    refreshing,
    refresh,
    isFavorite,
    toggleFavorite,
    continueWatching,
  } = useApp();

  const featured = useMemo(() => {
    if (series.length === 0) return undefined;
    return series[DAY_INDEX % series.length];
  }, [series]);

  const topRated = useMemo(
    () =>
      [...series]
        .sort((a, b) => (b.puntuacion ?? 0) - (a.puntuacion ?? 0))
        .slice(0, 12),
    [series]
  );

  const latest = useMemo(
    () =>
      [...series]
        .sort((a, b) => (b.anio ?? 0) - (a.anio ?? 0))
        .slice(0, 12),
    [series]
  );

  if (!bootstrapped) {
    return <HomeSkeleton />;
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={{
        paddingTop: insets.top + 10,
        paddingBottom: 140,
      }}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={refresh}
          tintColor={colors.primary}
          colors={[colors.primary]}
          progressBackgroundColor={colors.surface}
        />
      }>
      <View style={styles.header}>
        <Logo />
        <View style={styles.headerRight}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Estado de la API"
            onPress={() => router.push('/ajustes')}
            style={({ pressed }) => [styles.statusPill, pressed && { opacity: 0.7 }]}>
            <StatusDot online={mode === 'api'} />
            <Text style={styles.statusText}>
              {mode === 'api' ? 'API' : 'Local'}
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Buscar anime"
            onPress={() => router.push('/explorar')}
            style={({ pressed }) => [styles.searchButton, pressed && { opacity: 0.7 }]}>
            <Ionicons name="search" size={19} color={colors.text} />
          </Pressable>
        </View>
      </View>

      <View style={styles.greeting}>
        <Text style={styles.eyebrow}>Bienvenido a Luizen</Text>
        <Text style={styles.heading}>¿Qué vemos hoy?</Text>
        <Text style={styles.subheading}>
          Tu catálogo de anime, tus capítulos y tu progreso en un solo lugar.
        </Text>
      </View>

      {mode === 'local' ? (
        <Pressable
          onPress={() => router.push('/ajustes')}
          style={({ pressed }) => [styles.offline, pressed && { opacity: 0.8 }]}>
          <Ionicons name="cloud-offline-outline" size={16} color={colors.gold} />
          <Text style={styles.offlineText}>
            Modo local: la API no responde. Toca para configurarla.
          </Text>
          <Ionicons name="chevron-forward" size={14} color={colors.gold} />
        </Pressable>
      ) : null}

      {featured ? (
        <Hero
          serie={featured}
          favorite={isFavorite(featured.id)}
          onToggleFavorite={() => toggleFavorite(featured.id)}
        />
      ) : null}

      {continueWatching.length > 0 ? (
        <View style={styles.section}>
          <SectionHeader
            eyebrow="Retoma donde lo dejaste"
            title="Continuar viendo"
          />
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
        <SectionHeader
          eyebrow="Lo mejor del catálogo"
          title="Mejor valoradas"
          actionLabel="Ver todo"
          onAction={() => router.push('/explorar')}
        />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.posterRow}>
          {topRated.map((serie) => (
            <SeriePosterCard key={serie.id} serie={serie} />
          ))}
        </ScrollView>
      </View>

      <View style={styles.section}>
        <SectionHeader
          eyebrow="Recién añadidos"
          title="Estrenos"
          actionLabel="Explorar"
          onAction={() => router.push('/explorar')}
        />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.posterRow}>
          {latest.map((serie) => (
            <SeriePosterCard key={serie.id} serie={serie} />
          ))}
        </ScrollView>
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={() => router.push('/explorar')}
        style={({ pressed }) => [styles.ctaWrap, pressed && { opacity: 0.9 }]}>
        <LinearGradient
          colors={['rgba(62,232,242,0.16)', 'rgba(139,92,246,0.16)'] as const}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.cta}>
          <View style={styles.ctaIcon}>
            <Ionicons name="planet-outline" size={26} color={colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.ctaEyebrow}>Catálogo completo</Text>
            <Text style={styles.ctaTitle}>Encuentra tu próximo anime</Text>
            <Text style={styles.ctaSub}>
              {series.length} series · {series.reduce((total, item) => total + item.episodios, 0)}{' '}
              capítulos
            </Text>
          </View>
          <View style={styles.ctaArrow}>
            <Ionicons name="arrow-forward" size={18} color={colors.bg} />
          </View>
        </LinearGradient>
      </Pressable>

      <Text style={styles.footer}>
        Luizen · catálogo servido por AnimeFLV-API
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 22,
  },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 34,
    paddingHorizontal: 11,
    borderRadius: radius.full,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: colors.border,
  },
  statusText: {
    fontFamily: fonts.semibold,
    fontSize: 10.5,
    color: colors.muted,
    letterSpacing: 0.4,
  },
  searchButton: {
    width: 42,
    height: 42,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: colors.border,
  },
  greeting: { paddingHorizontal: 20, marginBottom: 20 },
  eyebrow: {
    fontFamily: fonts.semibold,
    fontSize: 10.5,
    letterSpacing: 1.8,
    textTransform: 'uppercase',
    color: colors.primary,
    marginBottom: 8,
  },
  heading: {
    fontFamily: fonts.bold,
    fontSize: 36,
    lineHeight: 38,
    letterSpacing: -1.4,
    color: colors.text,
  },
  subheading: {
    fontFamily: fonts.regular,
    fontSize: 13.5,
    lineHeight: 20,
    color: colors.muted,
    marginTop: 8,
    maxWidth: 330,
  },
  offline: {
    marginHorizontal: 20,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: radius.md,
    backgroundColor: 'rgba(255,200,87,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,200,87,0.22)',
  },
  offlineText: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 11.5,
    color: colors.gold,
  },
  section: { marginTop: 34 },
  continueRow: { paddingHorizontal: 20, gap: 12 },
  posterRow: { paddingHorizontal: 20, gap: 14 },
  ctaWrap: { marginHorizontal: 20, marginTop: 36 },
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 18,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: 'rgba(62,232,242,0.2)',
  },
  ctaIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(5,7,13,0.45)',
  },
  ctaEyebrow: {
    fontFamily: fonts.semibold,
    fontSize: 9.5,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.primary,
    marginBottom: 4,
  },
  ctaTitle: {
    fontFamily: fonts.bold,
    fontSize: 16.5,
    letterSpacing: -0.3,
    color: colors.text,
  },
  ctaSub: {
    fontFamily: fonts.regular,
    fontSize: 11.5,
    color: colors.muted,
    marginTop: 3,
  },
  ctaArrow: {
    width: 34,
    height: 34,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    marginTop: 32,
    textAlign: 'center',
    fontFamily: fonts.regular,
    fontSize: 10.5,
    color: colors.faint,
  },
});
