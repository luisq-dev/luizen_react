export type RawSerie = {
  titulo?: string;
  _titulo?: string;
  titulo_original?: string;
  descripcion?: string;
  caratula?: string;
  banner?: string;
  link?: string;
  anio?: number;
  generos?: string[];
  episodios?: number;
  estado?: string;
  puntuacion?: number;
  capitulos?: Record<string, string>;
};

export type Serie = {
  id: string;
  titulo: string;
  tituloOriginal?: string;
  descripcion: string;
  caratula: string;
  banner?: string;
  link: string;
  anio?: number;
  generos: string[];
  episodios: number;
  estado?: string;
  puntuacion?: number;
  capitulos: Record<string, string>;
};

export type WatchProgress = {
  chapter: number;
  updatedAt: number;
};
