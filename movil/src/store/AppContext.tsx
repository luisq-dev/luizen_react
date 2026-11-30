import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { fetchCatalog, getAutoApiUrl, localCatalog, pingApi } from '../api/client';
import type { Serie, WatchProgress } from '../types';

const STORAGE_KEY = 'luizen.state.v1';

export type ApiMode = 'loading' | 'api' | 'local';

type ContinueItem = {
  serie: Serie;
  progress: WatchProgress;
};

type AppContextValue = {
  series: Serie[];
  mode: ApiMode;
  bootstrapped: boolean;
  refreshing: boolean;
  apiUrl: string;
  favorites: string[];
  seen: Record<string, boolean>;
  last: Record<string, WatchProgress>;
  favoriteSeries: Serie[];
  continueWatching: ContinueItem[];
  stats: { series: number; chapters: number };
  getSerie: (id: string) => Serie | undefined;
  isFavorite: (id: string) => boolean;
  toggleFavorite: (id: string) => void;
  isSeen: (id: string, chapter: number) => boolean;
  toggleSeen: (id: string, chapter: number) => void;
  setLastChapter: (id: string, chapter: number) => void;
  refresh: () => Promise<void>;
  changeApiUrl: (url: string) => Promise<boolean>;
  clearLibrary: () => void;
};

const AppContext = createContext<AppContextValue | null>(null);

const tap = () => {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
};

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [series, setSeries] = useState<Serie[]>(localCatalog);
  const [mode, setMode] = useState<ApiMode>('loading');
  const [bootstrapped, setBootstrapped] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [apiUrl, setApiUrl] = useState(getAutoApiUrl());
  const [favorites, setFavorites] = useState<string[]>([]);
  const [seen, setSeen] = useState<Record<string, boolean>>({});
  const [last, setLast] = useState<Record<string, WatchProgress>>({});
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);
        if (stored && mounted) {
          const parsed = JSON.parse(stored) as {
            favorites?: string[];
            seen?: Record<string, boolean>;
            last?: Record<string, WatchProgress>;
            apiUrl?: string;
          };

          if (Array.isArray(parsed.favorites)) setFavorites(parsed.favorites);
          if (parsed.seen && typeof parsed.seen === 'object') setSeen(parsed.seen);
          if (parsed.last && typeof parsed.last === 'object') setLast(parsed.last);
          if (typeof parsed.apiUrl === 'string' && parsed.apiUrl) {
            setApiUrl(parsed.apiUrl);
          }
        }
      } catch {
        // Si el almacenamiento falla, la app sigue funcionando en memoria.
      } finally {
        if (mounted) {
          setHydrated(true);
        }
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;

    AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ favorites, seen, last, apiUrl })
    ).catch(() => {});
  }, [hydrated, favorites, seen, last, apiUrl]);

  const load = useCallback(async (url: string) => {
    try {
      const remote = await fetchCatalog(url);
      setSeries(remote);
      setMode('api');
    } catch {
      setSeries(localCatalog);
      setMode('local');
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    let active = true;

    (async () => {
      await load(apiUrl);
      if (active) setBootstrapped(true);
    })();

    return () => {
      active = false;
    };
  }, [hydrated, apiUrl, load]);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    await load(apiUrl);
    setRefreshing(false);
  }, [apiUrl, load]);

  const changeApiUrl = useCallback(
    async (url: string) => {
      const clean = url.trim().replace(/\/+$/, '');
      if (!clean) return false;

      setApiUrl(clean);
      setBootstrapped(false);
      await load(clean);
      setBootstrapped(true);
      return true;
    },
    [load]
  );

  const getSerie = useCallback(
    (id: string) => series.find((item) => item.id === id),
    [series]
  );

  const isFavorite = useCallback(
    (id: string) => favorites.includes(id),
    [favorites]
  );

  const toggleFavorite = useCallback((id: string) => {
    tap();
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const isSeen = useCallback(
    (id: string, chapter: number) => Boolean(seen[`${id}#${chapter}`]),
    [seen]
  );

  const toggleSeen = useCallback((id: string, chapter: number) => {
    tap();
    const key = `${id}#${chapter}`;
    setSeen((prev) => {
      const next = { ...prev };
      if (next[key]) {
        delete next[key];
      } else {
        next[key] = true;
      }
      return next;
    });
  }, []);

  const setLastChapter = useCallback((id: string, chapter: number) => {
    setLast((prev) => {
      if (prev[id]?.chapter === chapter) return prev;
      return { ...prev, [id]: { chapter, updatedAt: Date.now() } };
    });
  }, []);

  const clearLibrary = useCallback(() => {
    tap();
    setFavorites([]);
    setSeen({});
    setLast({});
  }, []);

  const favoriteSeries = useMemo(
    () =>
      favorites
        .map((id) => series.find((item) => item.id === id))
        .filter((item): item is Serie => Boolean(item)),
    [favorites, series]
  );

  const continueWatching = useMemo<ContinueItem[]>(() => {
    return Object.entries(last)
      .map(([id, progress]) => {
        const serie = series.find((item) => item.id === id);
        return serie ? { serie, progress } : null;
      })
      .filter((item): item is ContinueItem => item !== null)
      .sort((a, b) => b.progress.updatedAt - a.progress.updatedAt)
      .slice(0, 10);
  }, [last, series]);

  const stats = useMemo(
    () => ({ series: favorites.length, chapters: Object.keys(seen).length }),
    [favorites, seen]
  );

  const value = useMemo<AppContextValue>(
    () => ({
      series,
      mode,
      bootstrapped,
      refreshing,
      apiUrl,
      favorites,
      seen,
      last,
      favoriteSeries,
      continueWatching,
      stats,
      getSerie,
      isFavorite,
      toggleFavorite,
      isSeen,
      toggleSeen,
      setLastChapter,
      refresh,
      changeApiUrl,
      clearLibrary,
    }),
    [
      series,
      mode,
      bootstrapped,
      refreshing,
      apiUrl,
      favorites,
      seen,
      last,
      favoriteSeries,
      continueWatching,
      stats,
      getSerie,
      isFavorite,
      toggleFavorite,
      isSeen,
      toggleSeen,
      setLastChapter,
      refresh,
      changeApiUrl,
      clearLibrary,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const value = useContext(AppContext);
  if (!value) {
    throw new Error('useApp debe usarse dentro de <AppProvider>');
  }
  return value;
}

export async function testApiUrl(url: string): Promise<boolean> {
  return pingApi(url);
}
