import Constants from 'expo-constants';
import { Platform } from 'react-native';

import catalogJson from '../data/catalog.json';
import type { RawSerie, Serie } from '../types';
import { slugify } from '../utils/format';

const API_PORT = 8080;
const REQUEST_TIMEOUT = 6000;

/**
 * La app corre en el móvil, así que "localhost" apunta al teléfono, no al PC.
 * Expo expone la IP de la máquina de desarrollo en hostUri y la reutilizamos
 * para hablar con la API por la red local.
 */
export function getAutoApiUrl(): string {
  const fromEnv = process.env.EXPO_PUBLIC_API_URL;
  if (fromEnv) return fromEnv.replace(/\/+$/, '');

  const hostUri =
    Constants.expoConfig?.hostUri ??
    (Constants as { expoGoConfig?: { debuggerHost?: string } }).expoGoConfig?.debuggerHost ??
    '';

  const host = String(hostUri).split(':')[0];

  if (host && host !== 'localhost' && host !== '127.0.0.1') {
    return `http://${host}:${API_PORT}`;
  }

  if (Platform.OS === 'android') {
    return `http://10.0.2.2:${API_PORT}`;
  }

  return `http://localhost:${API_PORT}`;
}

export function normalizeSerie(raw: RawSerie, index = 0): Serie | null {
  const titulo = String(raw.titulo ?? raw._titulo ?? '').trim();
  if (!titulo) return null;

  const link = String(raw.link ?? '').trim();
  const capitulos =
    raw.capitulos && typeof raw.capitulos === 'object' ? raw.capitulos : {};
  const linkSlug = link.match(/\/anime\/([^/?#]+)/)?.[1];
  const id = linkSlug || slugify(titulo) || `serie-${index}`;
  const fromChapters = Object.keys(capitulos).length;
  const episodios =
    Number(raw.episodios) > 0 ? Number(raw.episodios) : fromChapters || 12;

  return {
    id,
    titulo,
    tituloOriginal: raw.titulo_original,
    descripcion: String(raw.descripcion ?? '').trim(),
    caratula: String(raw.caratula ?? ''),
    banner: raw.banner || undefined,
    link,
    anio: typeof raw.anio === 'number' ? raw.anio : undefined,
    generos: Array.isArray(raw.generos) ? raw.generos.filter(Boolean) : [],
    episodios,
    estado: raw.estado,
    puntuacion: typeof raw.puntuacion === 'number' ? raw.puntuacion : undefined,
    capitulos,
  };
}

export const localCatalog: Serie[] = (catalogJson as { series: RawSerie[] }).series
  .map((raw, index) => normalizeSerie(raw, index))
  .filter((serie): serie is Serie => serie !== null);

export async function fetchCatalog(baseUrl: string): Promise<Serie[]> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);

  try {
    const response = await fetch(`${baseUrl.replace(/\/+$/, '')}/series`, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`La API respondió ${response.status}`);
    }

    const data: unknown = await response.json();
    const list = Array.isArray(data)
      ? data
      : (data as { series?: RawSerie[] })?.series;

    if (!Array.isArray(list) || list.length === 0) {
      throw new Error('El catálogo de la API está vacío');
    }

    const normalized = list
      .map((raw, index) => normalizeSerie(raw as RawSerie, index))
      .filter((serie): serie is Serie => serie !== null);

    if (normalized.length === 0) {
      throw new Error('El catálogo de la API no es válido');
    }

    return normalized;
  } finally {
    clearTimeout(timer);
  }
}

export async function pingApi(baseUrl: string): Promise<boolean> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3500);

  try {
    const response = await fetch(`${baseUrl.replace(/\/+$/, '')}/status`, {
      signal: controller.signal,
    });
    return response.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

export function getChapterLink(serie: Serie, chapter: number): string {
  const direct = serie.capitulos[String(chapter)];
  if (direct) return direct;

  if (serie.link.includes('/anime/')) {
    return `${serie.link.replace('/anime/', '/ver/').replace(/\/+$/, '')}-${chapter}`;
  }

  return serie.link;
}
