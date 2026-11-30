import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';

import { EpisodeGrid } from '../../../components/EpisodeGrid';
import { GenreTags } from '../../../components/SerieCard';
import { EmptyState } from '../../../components/ui';
import { getChapterLink } from '../../../src/api/client';
import { useApp } from '../../../src/store/AppContext';
import { colors, fonts, radius } from '../../../src/theme';

export default function WatchScreen() {
  const { id, cap } = useLocalSearchParams<{ id: string; cap: string }>();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const scrollRef = useRef<ScrollView>(null);

  const {
    getSerie,
    bootstrapped,
    isSeen,
    toggleSeen,
    setLastChapter,
    last,
  } = useApp();

  const serie = getSerie(String(id));
  const chapter = Math.max(1, Number(cap) || 1);

  const [started, setStarted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const seen = serie ? isSeen(serie.id, chapter) : false;
  const link = useMemo(
    () => (serie ? getChapterLink(serie, chapter) : ''),
    [serie, chapter]
  );

  useEffect(() => {
    if (!serie) return;
    setLastChapter(serie.id, chapter);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [serie, chapter, setLastChapter]);

  const [loadedChapter, setLoadedChapter] = useState(chapter);

  if (chapter !== loadedChapter) {
    setLoadedChapter(chapter);
    setError(null);
    setLoading(true);
  }

  const openSource = () => {
    if (!link) return;
    WebBrowser.openBrowserAsync(link).catch(() => {});
  };

  const startPlayback = () => {
    if (!serie) return;
    if (Platform.OS === 'web') {
      openSource();
      return;
    }
    setStarted(true);
    setError(null);
    setLoading(true);
    if (!seen) toggleSeen(serie.id, chapter);
  };

  const goToChapter = (target: number) => {
    if (!serie) return;
    if (target < 1 || target > serie.episodios) return;
    router.replace(`/ver/${serie.id}/${target}`);
  };

  const goBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace(serie ? `/serie/${serie.id}` : '/');
    }
  };

  if (!bootstrapped) {
    return (
      <View style={[styles.screen, { paddingTop: insets.top }]}>
        <View style={styles.loadingScreen}>
          <ActivityIndicator color={colors.primary} />
        </View>
      </View>
    );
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
          icon="film-outline"
          title="Capítulo no disponible"
          message="No encontramos esta serie en el catálogo actual."
          actionLabel="Ir al catálogo"
          onAction={() => router.replace('/explorar')}
        />
      </View>
    );
  }

  const playerHeight = Math.min((width * 9) / 16, 430);
  const hasPrev = chapter > 1;
  const hasNext = chapter < serie.episodios;

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + 6 }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Volver"
          onPress={goBack}
          style={({ pressed }) => [styles.headerButton, pressed && { opacity: 0.7 }]}>
          <Ionicons name="arrow-back" size={20} color={colors.text} />
        </Pressable>

        <View style={styles.headerCenter}>
          <Text numberOfLines={1} style={styles.headerTitle}>
            {serie.titulo}
          </Text>
          <Text style={styles.headerSub}>
            Capítulo {chapter} de {serie.episodios}
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Abrir en el navegador"
          onPress={openSource}
          style={({ pressed }) => [styles.headerButton, pressed && { opacity: 0.7 }]}>
          <Ionicons name="open-outline" size={18} color={colors.text} />
        </Pressable>
      </View>

      <ScrollView
        ref={scrollRef}
        contentContainerStyle={{ paddingBottom: 130 }}
        showsVerticalScrollIndicator={false}>
        <View style={[styles.player, { height: playerHeight }]}>
          {started && Platform.OS !== 'web' ? (
            <WebView
              key={`${chapter}-${reloadKey}`}
              source={{ uri: link }}
              style={StyleSheet.absoluteFill}
              originWhitelist={['*']}
              javaScriptEnabled
              domStorageEnabled
              allowsInlineMediaPlayback
              mediaPlaybackRequiresUserAction={false}
              setSupportMultipleWindows={false}
              mixedContentMode="compatibility"
              onLoadStart={() => setLoading(true)}
              onLoadEnd={() => setLoading(false)}
              onError={(event) => {
                setError(
                  event.nativeEvent.description ||
                    'No se pudo cargar el capítulo.'
                );
                setLoading(false);
              }}
              onHttpError={() => {
                setError('La fuente del capítulo no está disponible ahora mismo.');
                setLoading(false);
              }}
            />
          ) : (
            <Pressable
              onPress={startPlayback}
              accessibilityRole="button"
              accessibilityLabel={`Reproducir capítulo ${chapter}`}
              style={styles.posterPlayer}>
              <Image
                source={{ uri: serie.banner || serie.caratula }}
                style={StyleSheet.absoluteFill}
                contentFit="cover"
                transition={300}
                cachePolicy="memory-disk"
                blurRadius={2}
              />
              <LinearGradient
                colors={['rgba(5,7,13,0.35)', 'rgba(5,7,13,0.82)'] as const}
                style={StyleSheet.absoluteFill}
              />
              <View style={styles.playerCenter}>
                <View style={styles.playCircle}>
                  <Ionicons name="play" size={30} color="#04121A" />
                </View>
                <Text style={styles.playerTitle}>Reproducir capítulo {chapter}</Text>
                <Text style={styles.playerHint}>
                  {Platform.OS === 'web'
                    ? 'Se abrirá la fuente original en tu navegador'
                    : 'Se abre la fuente original dentro de Luizen'}
                </Text>
              </View>
              <View style={styles.sourceBadge}>
                <Ionicons name="tv-outline" size={11} color={colors.text} />
                <Text style={styles.sourceBadgeText}>Fuente externa</Text>
              </View>
            </Pressable>
          )}

          {started && loading && !error ? (
            <View pointerEvents="none" style={styles.playerOverlay}>
              <ActivityIndicator color={colors.primary} />
              <Text style={styles.overlayText}>Cargando capítulo…</Text>
            </View>
          ) : null}

          {started && error ? (
            <View style={styles.playerOverlay}>
              <View style={styles.errorIcon}>
                <Ionicons name="cloud-offline-outline" size={26} color={colors.gold} />
              </View>
              <Text style={styles.errorTitle}>No se pudo cargar el capítulo</Text>
              <Text style={styles.overlayText}>
                La fuente puede estar bloqueada o sin conexión.
              </Text>
              <View style={styles.errorActions}>
                <Pressable
                  onPress={() => {
                    setError(null);
                    setLoading(true);
                    setReloadKey((value) => value + 1);
                  }}
                  style={({ pressed }) => [styles.retryButton, pressed && { opacity: 0.7 }]}>
                  <Ionicons name="refresh" size={15} color={colors.bg} />
                  <Text style={styles.retryText}>Reintentar</Text>
                </Pressable>
                <Pressable
                  onPress={openSource}
                  style={({ pressed }) => [styles.externalButton, pressed && { opacity: 0.7 }]}>
                  <Ionicons name="open-outline" size={15} color={colors.text} />
                  <Text style={styles.externalText}>Abrir fuera</Text>
                </Pressable>
              </View>
            </View>
          ) : null}
        </View>

        <View style={styles.content}>
          <Text style={styles.eyebrow}>
            Reproduciendo · Capítulo {chapter}
          </Text>
          <Text style={styles.title}>{serie.titulo}</Text>
          <View style={styles.metaRow}>
            <Text style={styles.metaText}>
              {serie.anio ?? '—'} · {serie.episodios} episodios
            </Text>
            {serie.puntuacion ? (
              <View style={styles.score}>
                <Ionicons name="star" size={11} color={colors.gold} />
                <Text style={styles.scoreText}>{serie.puntuacion.toFixed(1)}</Text>
              </View>
            ) : null}
          </View>
          <GenreTags serie={serie} limit={3} />

          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={seen ? 'Marcar como no visto' : 'Marcar como visto'}
              onPress={() => toggleSeen(serie.id, chapter)}
              style={({ pressed }) => [
                styles.seenButton,
                seen && styles.seenButtonActive,
                pressed && { opacity: 0.75 },
              ]}>
              <Ionicons
                name={seen ? 'checkmark-circle' : 'ellipse-outline'}
                size={18}
                color={seen ? colors.primary : colors.muted}
              />
              <Text style={[styles.seenText, seen && { color: colors.primary }]}>
                {seen ? 'Visto' : 'Marcar como visto'}
              </Text>
            </Pressable>

            <View style={styles.navGroup}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Capítulo anterior"
                disabled={!hasPrev}
                onPress={() => goToChapter(chapter - 1)}
                style={({ pressed }) => [
                  styles.navButton,
                  !hasPrev && styles.navDisabled,
                  pressed && { opacity: 0.7 },
                ]}>
                <Ionicons
                  name="play-skip-back"
                  size={17}
                  color={hasPrev ? colors.text : colors.faint}
                />
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Capítulo siguiente"
                disabled={!hasNext}
                onPress={() => goToChapter(chapter + 1)}
                style={({ pressed }) => [
                  styles.navButton,
                  !hasNext && styles.navDisabled,
                  pressed && { opacity: 0.7 },
                ]}>
                <Ionicons
                  name="play-skip-forward"
                  size={17}
                  color={hasNext ? colors.text : colors.faint}
                />
              </Pressable>
            </View>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Capítulos</Text>
              <Pressable
                onPress={() => router.push(`/serie/${serie.id}`)}
                hitSlop={8}
                style={styles.detailLink}>
                <Text style={styles.detailLinkText}>Ver ficha</Text>
                <Ionicons name="chevron-forward" size={13} color={colors.primary} />
              </Pressable>
            </View>

            <EpisodeGrid
              serie={serie}
              active={chapter}
              isSeen={(value) => isSeen(serie.id, value)}
              onSelect={goToChapter}
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Sobre la serie</Text>
            <Text numberOfLines={4} style={styles.description}>
              {serie.descripcion}
            </Text>
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={openSource}
            style={({ pressed }) => [styles.sourceButton, pressed && { opacity: 0.75 }]}>
            <Ionicons name="link-outline" size={16} color={colors.primary} />
            <Text style={styles.sourceText}>Abrir fuente del capítulo</Text>
            <Ionicons name="open-outline" size={14} color={colors.faint} />
          </Pressable>

          <Text style={styles.legal}>
            Luizen no aloja vídeos. El capítulo se carga desde su fuente original.
            {last[serie.id] ? ` Guardado en capítulo ${last[serie.id].chapter}.` : ''}
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  loadingScreen: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingBottom: 10,
    backgroundColor: colors.bg,
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: colors.border,
  },
  headerCenter: { flex: 1, alignItems: 'center' },
  headerTitle: {
    fontFamily: fonts.semibold,
    fontSize: 13,
    color: colors.text,
    maxWidth: 220,
  },
  headerSub: {
    fontFamily: fonts.regular,
    fontSize: 10.5,
    color: colors.faint,
    marginTop: 2,
  },
  player: {
    width: '100%',
    backgroundColor: '#000000',
    overflow: 'hidden',
  },
  posterPlayer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  playerCenter: { alignItems: 'center', gap: 10, paddingHorizontal: 24 },
  playCircle: {
    width: 66,
    height: 66,
    borderRadius: 33,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.primary,
    shadowOpacity: 0.5,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 0 },
    elevation: 10,
  },
  playerTitle: {
    fontFamily: fonts.semibold,
    fontSize: 14,
    color: colors.text,
    marginTop: 4,
  },
  playerHint: {
    fontFamily: fonts.regular,
    fontSize: 11,
    color: colors.muted,
    textAlign: 'center',
  },
  sourceBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: radius.full,
    backgroundColor: 'rgba(5,7,13,0.6)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
  },
  sourceBadgeText: {
    fontFamily: fonts.medium,
    fontSize: 9.5,
    color: 'rgba(255,255,255,0.8)',
  },
  playerOverlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(5,7,13,0.88)',
    paddingHorizontal: 24,
    gap: 8,
  },
  overlayText: {
    fontFamily: fonts.regular,
    fontSize: 11.5,
    color: colors.muted,
    textAlign: 'center',
  },
  errorIcon: {
    width: 54,
    height: 54,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,200,87,0.12)',
    marginBottom: 4,
  },
  errorTitle: {
    fontFamily: fonts.semibold,
    fontSize: 14,
    color: colors.text,
  },
  errorActions: { flexDirection: 'row', gap: 10, marginTop: 10 },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 38,
    paddingHorizontal: 16,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
  },
  retryText: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    color: colors.bg,
  },
  externalButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 38,
    paddingHorizontal: 16,
    borderRadius: radius.full,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  externalText: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    color: colors.text,
  },
  content: { paddingHorizontal: 20, paddingTop: 20 },
  eyebrow: {
    fontFamily: fonts.semibold,
    fontSize: 10,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: colors.primary,
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: 23,
    letterSpacing: -0.7,
    color: colors.text,
    marginTop: 6,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 6,
    marginBottom: 10,
  },
  metaText: {
    fontFamily: fonts.medium,
    fontSize: 11.5,
    color: colors.muted,
  },
  score: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: radius.full,
    backgroundColor: 'rgba(255,200,87,0.09)',
  },
  scoreText: {
    fontFamily: fonts.bold,
    fontSize: 10.5,
    color: colors.gold,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 20,
    gap: 12,
  },
  seenButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    height: 42,
    paddingHorizontal: 14,
    borderRadius: radius.full,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: colors.border,
  },
  seenButtonActive: {
    backgroundColor: colors.primarySoft,
    borderColor: 'rgba(62,232,242,0.35)',
  },
  seenText: {
    fontFamily: fonts.medium,
    fontSize: 11.5,
    color: colors.muted,
  },
  navGroup: { flexDirection: 'row', gap: 8 },
  navButton: {
    width: 42,
    height: 42,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: colors.border,
  },
  navDisabled: { opacity: 0.35 },
  section: { marginTop: 28 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  sectionTitle: {
    fontFamily: fonts.bold,
    fontSize: 17,
    letterSpacing: -0.3,
    color: colors.text,
  },
  detailLink: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  detailLinkText: {
    fontFamily: fonts.semibold,
    fontSize: 11.5,
    color: colors.primary,
  },
  description: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 20,
    color: colors.muted,
    marginTop: 10,
  },
  sourceButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    height: 46,
    paddingHorizontal: 16,
    borderRadius: radius.full,
    marginTop: 28,
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: 'rgba(62,232,242,0.25)',
  },
  sourceText: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 12,
    color: colors.primary,
  },
  legal: {
    fontFamily: fonts.regular,
    fontSize: 9.5,
    lineHeight: 15,
    color: colors.faint,
    marginTop: 18,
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
