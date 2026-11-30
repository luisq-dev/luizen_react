import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EpisodeGrid } from '../../components/EpisodeGrid';
import { Poster } from '../../components/Poster';
import { GenreTags, MetaRow } from '../../components/SerieCard';
import { DetailSkeleton } from '../../components/Skeletons';
import { EmptyState, PrimaryButton } from '../../components/ui';
import { useApp } from '../../src/store/AppContext';
import { colors, fonts, radius, shadow } from '../../src/theme';

export default function SerieDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const {
    getSerie,
    bootstrapped,
    isFavorite,
    toggleFavorite,
    isSeen,
    last,
  } = useApp();

  const [expanded, setExpanded] = useState(false);

  const serie = getSerie(String(id));
  const contentWidth = Math.min(width, 720);

  const watched = useMemo(() => {
    if (!serie) return 0;
    let count = 0;
    for (let chapter = 1; chapter <= serie.episodios; chapter += 1) {
      if (isSeen(serie.id, chapter)) count += 1;
    }
    return count;
  }, [serie, isSeen]);

  const goBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  if (!bootstrapped) {
    return <DetailSkeleton />;
  }

  if (!serie) {
    return (
      <View style={[styles.screen, { paddingTop: insets.top + 20 }]}>
        <View style={styles.missingHeader}>
          <Pressable onPress={goBack} style={styles.backButton}>
            <Ionicons name="arrow-back" size={20} color={colors.text} />
          </Pressable>
        </View>
        <EmptyState
          icon="alert-circle-outline"
          title="Serie no encontrada"
          message="Puede que el catálogo haya cambiado. Vuelve a explorar para encontrar tu anime."
          actionLabel="Ir al catálogo"
          onAction={() => router.replace('/explorar')}
        />
      </View>
    );
  }

  const favorite = isFavorite(serie.id);
  const nextChapter = last[serie.id]?.chapter ?? 1;

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={{ paddingBottom: 60 }}
      showsVerticalScrollIndicator={false}>
      <View style={[styles.backdrop, { height: Math.max(300, Math.min(400, width * 0.85)) }]}>
        <Image
          source={{ uri: serie.banner || serie.caratula }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={300}
          cachePolicy="memory-disk"
        />
        <LinearGradient
          colors={['rgba(5,7,13,0.72)', 'rgba(5,7,13,0.15)', colors.bg] as const}
          locations={[0, 0.42, 1]}
          style={StyleSheet.absoluteFill}
        />

        <View style={[styles.topBar, { paddingTop: insets.top + 6 }]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Volver"
            onPress={goBack}
            style={({ pressed }) => [styles.glassButton, pressed && { opacity: 0.7 }]}>
            <Ionicons name="arrow-back" size={20} color={colors.text} />
          </Pressable>

          <View style={styles.topActions}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={favorite ? 'Quitar de mi lista' : 'Añadir a mi lista'}
              onPress={() => toggleFavorite(serie.id)}
              style={({ pressed }) => [
                styles.glassButton,
                favorite && styles.glassButtonActive,
                pressed && { opacity: 0.7 },
              ]}>
              <Ionicons
                name={favorite ? 'bookmark' : 'bookmark-outline'}
                size={19}
                color={favorite ? colors.primary : colors.text}
              />
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Abrir fuente original"
              onPress={() => WebBrowser.openBrowserAsync(serie.link).catch(() => {})}
              style={({ pressed }) => [styles.glassButton, pressed && { opacity: 0.7 }]}>
              <Ionicons name="open-outline" size={18} color={colors.text} />
            </Pressable>
          </View>
        </View>
      </View>

      <View style={[styles.content, { width: contentWidth }]}>
        <View style={styles.heroRow}>
          <View style={styles.posterWrap}>
            <Poster
              uri={serie.caratula}
              title={serie.titulo}
              width={112}
              height={160}
              borderRadius={18}
              style={shadow.card}
            />
          </View>

          <View style={styles.heroInfo}>
            {serie.tituloOriginal ? (
              <Text style={styles.original} numberOfLines={1}>
                {serie.tituloOriginal}
              </Text>
            ) : null}
            <Text style={styles.title}>{serie.titulo}</Text>
            <MetaRow serie={serie} />
            <GenreTags serie={serie} limit={3} />
          </View>
        </View>

        <View style={styles.actions}>
          <PrimaryButton
            label={`${last[serie.id] ? 'Continuar' : 'Ver'} cap. ${nextChapter}`}
            onPress={() => router.push(`/ver/${serie.id}/${nextChapter}`)}
            style={{ flex: 1 }}
          />
          <Pressable
            accessibilityRole="button"
            onPress={() => toggleFavorite(serie.id)}
            style={({ pressed }) => [
              styles.actionSquare,
              favorite && styles.actionSquareActive,
              pressed && { opacity: 0.7 },
            ]}>
            <Ionicons
              name={favorite ? 'bookmark' : 'add'}
              size={22}
              color={favorite ? colors.primary : colors.text}
            />
          </Pressable>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Sinopsis</Text>
          <Text
            numberOfLines={expanded ? undefined : 4}
            style={styles.description}>
            {serie.descripcion || 'Sin descripción disponible para esta serie.'}
          </Text>
          {serie.descripcion.length > 180 ? (
            <Pressable onPress={() => setExpanded((value) => !value)} hitSlop={8} style={styles.moreButton}>
              <Text style={styles.moreText}>{expanded ? 'Leer menos' : 'Leer más'}</Text>
              <Ionicons
                name={expanded ? 'chevron-up' : 'chevron-down'}
                size={13}
                color={colors.primary}
              />
            </Pressable>
          ) : null}
        </View>

        <View style={styles.section}>
          <View style={styles.chaptersHeader}>
            <View>
              <Text style={styles.sectionTitle}>Capítulos</Text>
              <Text style={styles.chaptersSub}>
                {serie.episodios} en total
                {watched > 0 ? ` · ${watched} vistos` : ''}
              </Text>
            </View>
            {serie.puntuacion ? (
              <View style={styles.scoreBadge}>
                <Ionicons name="star" size={12} color={colors.gold} />
                <Text style={styles.scoreText}>{serie.puntuacion.toFixed(1)}</Text>
              </View>
            ) : null}
          </View>

          <EpisodeGrid
            serie={serie}
            active={last[serie.id]?.chapter}
            isSeen={(chapter) => isSeen(serie.id, chapter)}
            onSelect={(chapter) => router.push(`/ver/${serie.id}/${chapter}`)}
          />
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() => WebBrowser.openBrowserAsync(serie.link).catch(() => {})}
          style={({ pressed }) => [styles.sourceCard, pressed && { opacity: 0.75 }]}>
          <View style={styles.sourceIcon}>
            <Ionicons name="link-outline" size={18} color={colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.sourceTitle}>Ficha original</Text>
            <Text numberOfLines={1} style={styles.sourceUrl}>
              {serie.link}
            </Text>
          </View>
          <Ionicons name="open-outline" size={16} color={colors.faint} />
        </Pressable>

        <Text style={styles.legal}>
          Luizen no aloja vídeos. Los capítulos se abren desde su fuente original.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  backdrop: { width: '100%', backgroundColor: colors.surfaceAlt },
  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingBottom: 10,
  },
  topActions: { flexDirection: 'row', gap: 9 },
  glassButton: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(5,7,13,0.55)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
  },
  glassButtonActive: {
    backgroundColor: colors.primarySoft,
    borderColor: 'rgba(62,232,242,0.4)',
  },
  content: { alignSelf: 'center', paddingHorizontal: 20, marginTop: -64 },
  heroRow: { flexDirection: 'row', gap: 16, alignItems: 'flex-end' },
  posterWrap: { marginTop: -32 },
  heroInfo: { flex: 1, gap: 8, paddingBottom: 4 },
  original: {
    fontFamily: fonts.medium,
    fontSize: 11,
    color: colors.faint,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: 26,
    lineHeight: 29,
    letterSpacing: -0.9,
    color: colors.text,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 22,
  },
  actionSquare: {
    width: 52,
    height: 52,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: colors.border,
  },
  actionSquareActive: {
    backgroundColor: colors.primarySoft,
    borderColor: 'rgba(62,232,242,0.4)',
  },
  section: { marginTop: 30 },
  sectionTitle: {
    fontFamily: fonts.bold,
    fontSize: 18,
    letterSpacing: -0.4,
    color: colors.text,
  },
  description: {
    fontFamily: fonts.regular,
    fontSize: 13.5,
    lineHeight: 21,
    color: colors.muted,
    marginTop: 10,
  },
  moreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginTop: 10,
  },
  moreText: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    color: colors.primary,
  },
  chaptersHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  chaptersSub: {
    fontFamily: fonts.regular,
    fontSize: 11.5,
    color: colors.faint,
    marginTop: 4,
  },
  scoreBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.full,
    backgroundColor: 'rgba(255,200,87,0.09)',
    borderWidth: 1,
    borderColor: 'rgba(255,200,87,0.22)',
  },
  scoreText: {
    fontFamily: fonts.bold,
    fontSize: 12,
    color: colors.gold,
  },
  sourceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 28,
    padding: 14,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sourceIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },
  sourceTitle: {
    fontFamily: fonts.semibold,
    fontSize: 13,
    color: colors.text,
  },
  sourceUrl: {
    fontFamily: fonts.regular,
    fontSize: 10.5,
    color: colors.faint,
    marginTop: 2,
  },
  legal: {
    fontFamily: fonts.regular,
    fontSize: 10,
    lineHeight: 15,
    color: colors.faint,
    textAlign: 'center',
    marginTop: 22,
    paddingHorizontal: 20,
  },
  missingHeader: { paddingHorizontal: 20, marginBottom: 10 },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
});
