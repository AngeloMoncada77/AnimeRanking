import { useEffect, useState } from 'react';

import { getCandidateBaseUrls } from '@/context/AuthContext';

// Tipo de un anime tal como lo usamos en la interfaz.
export type Anime = {
  id: number;
  title: string;
  image: string;
  score: number;
  episodes: number | null;
  studio: string;
  genres: string;
};

// Convierte una fila de la tabla "animes" (que llega de nuestra API)
// al tipo Anime que usa la interfaz.
export function mapAnime(raw: any): Anime {
  return {
    id: raw?.id_anime ?? 0,
    title: raw?.titulo ?? 'Sin título',
    image: raw?.imagen ?? '',
    // En PostgreSQL el tipo DECIMAL puede llegar como número o como texto.
    score: typeof raw?.puntaje === 'number' ? raw.puntaje : Number(raw?.puntaje) || 0,
    episodes: typeof raw?.episodios === 'number' ? raw.episodios : null,
    studio: raw?.estudio ?? 'Desconocido',
    genres: raw?.genero ?? 'Anime',
  };
}

// Hook que trae el Top de animes desde NUESTRA API (n/api-anime),
// que a su vez los lee de la base de datos "pagina_anime".
// Los animes NO se escriben aquí: viven en la tabla "animes".
export function useTopAnime(limit = 12) {
  const [animes, setAnimes] = useState<Anime[]>([]);
  const [loading, setLoading] = useState(true);
  const [usingFallback, setUsingFallback] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function fetchTop() {
      // Probamos cada URL candidata hasta que alguna responda.
      for (const baseUrl of getCandidateBaseUrls()) {
        try {
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), 4000);

          const res = await fetch(`${baseUrl}/animes`, { signal: controller.signal });
          clearTimeout(timer);

          if (!res.ok) continue;

          const json = await res.json();
          const list: Anime[] = (Array.isArray(json) ? json : [])
            .map(mapAnime)
            .filter((a: Anime) => a.image);

          if (cancelled) return;
          if (list.length > 0) {
            setAnimes(list.slice(0, limit));
            setUsingFallback(false);
            setLoading(false);
            return;
          }
        } catch {
          // Esta URL no respondió: probamos la siguiente.
          continue;
        }
      }

      // Ninguna URL respondió: la API está apagada.
      if (!cancelled) {
        setUsingFallback(true);
        setLoading(false);
      }
    }

    fetchTop();
    return () => {
      cancelled = true;
    };
  }, [limit]);

  return { animes, loading, usingFallback };
}
