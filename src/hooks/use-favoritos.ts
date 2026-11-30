// Hook de favoritos: carga los favoritos del usuario y permite alternarlos.
// Lo comparten las vistas Inicio, Buscar y Rankings para pintar los corazones.

import { useCallback, useEffect, useState } from 'react';

import { apiDelete, apiGet, apiPost, ApiError } from '@/lib/api';

type FavoritoRow = { id_favorito: number; id_anime: number };

export function useFavoritos(idUsuario?: number) {
  const [ids, setIds] = useState<Set<number>>(new Set());

  useEffect(() => {
    if (!idUsuario) return;
    let cancelado = false;

    // Carga en cadena (.then): el callback corre de forma asíncrona,
    // fuera del cuerpo síncrono del effect (regla de React Hooks).
    apiGet<FavoritoRow[]>(`/favoritos/usuario/${idUsuario}`)
      .then((rows) => {
        if (!cancelado) setIds(new Set(rows.map((r) => r.id_anime)));
      })
      .catch(() => {
        // Sin API: los corazones quedan vacíos, la vista sigue funcionando.
      });

    return () => {
      cancelado = true;
    };
  }, [idUsuario]);

  // Devuelve true si quedó como favorito (para avisar a la UI de inmediato).
  const alternar = useCallback(
    async (idAnime: number): Promise<boolean> => {
      if (!idUsuario) return false;
      const eraFavorito = ids.has(idAnime);

      // Actualización optimista: cambia al instante y se revierte si falla.
      setIds((prev) => {
        const next = new Set(prev);
        if (eraFavorito) next.delete(idAnime);
        else next.add(idAnime);
        return next;
      });

      try {
        if (eraFavorito) {
          await apiDelete(`/favoritos/usuario/${idUsuario}/anime/${idAnime}`);
        } else {
          await apiPost('/favoritos', { id_usuario: idUsuario, id_anime: idAnime });
        }
        return !eraFavorito;
      } catch (err) {
        // Revierte el cambio optimista.
        setIds((prev) => {
          const next = new Set(prev);
          if (eraFavorito) next.add(idAnime);
          else next.delete(idAnime);
          return next;
        });
        // 409 = ya estaba (no es un error real para el usuario).
        if (err instanceof ApiError && err.status === 409) return true;
        return false;
      }
    },
    [idUsuario, ids],
  );

  return { ids, alternar };
}
