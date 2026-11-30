// Pestaña "Rankings": top completo desde la base de datos (GET /animes),
// con medalla para el podio y opciones de favorito / puntuar.

import { Ionicons } from '@expo/vector-icons';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { FavoriteButton } from '@/components/ui/favorite-button';
import { ScoreModal } from '@/components/ui/score-modal';
import { AnimeRow } from '@/components/ui/anime-row';
import { useAuth } from '@/context/AuthContext';
import { useFavoritos } from '@/hooks/use-favoritos';
import { mapAnime, type Anime } from '@/hooks/use-top-anime';
import { apiGet, apiPost } from '@/lib/api';

// Color de la medalla según la posición.
function medalColor(pos: number): string {
  if (pos === 1) return '#FBBF24'; // oro
  if (pos === 2) return '#CBD5E1'; // plata
  if (pos === 3) return '#D97706'; // bronce
  return '#0EA5E9';
}

export function RankingsView() {
  const { user } = useAuth();
  const favoritos = useFavoritos(user?.id_usuario);

  const [animes, setAnimes] = useState<Anime[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(false);

  const [animeScore, setAnimeScore] = useState<Anime | null>(null);
  const [guardando, setGuardando] = useState(false);

  const cargar = useCallback(async () => {
    try {
      const rows = await apiGet<unknown[]>('/animes');
      setAnimes(rows.map(mapAnime));
      setError(false);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    // Carga inicial en cadena (.then): el callback corre de forma asíncrona,
    // fuera del cuerpo síncrono del effect (regla de React Hooks).
    apiGet<unknown[]>('/animes')
      .then((rows) => {
        setAnimes(rows.map(mapAnime));
        setError(false);
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  const handlePuntuar = async (puntaje: number, comentario: string) => {
    if (!user?.id_usuario || !animeScore) return;
    setGuardando(true);
    try {
      await apiPost('/puntuaciones', {
        id_usuario: user.id_usuario,
        id_anime: animeScore.id,
        puntaje,
        comentario,
      });
      setAnimeScore(null);
    } catch {
      setError(true);
    } finally {
      setGuardando(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#22D3EE" />
        <Text style={styles.centerText}>Cargando rankings...</Text>
      </View>
    );
  }

  if (error && animes.length === 0) {
    return (
      <View style={styles.center}>
        <Ionicons name="cloud-offline-outline" size={46} color="#6B7280" />
        <Text style={styles.centerTitle}>No se pudieron cargar los rankings</Text>
        <Text style={styles.centerText}>Revisa que la API esté corriendo.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={animes}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            tintColor="#22D3EE"
            onRefresh={() => {
              setRefreshing(true);
              cargar();
            }}
          />
        }
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.title}>Ranking General</Text>
            <Text style={styles.subtitle}>
              {animes.length} animes ordenados por posición
            </Text>
          </View>
        }
        renderItem={({ item, index }) => {
          const pos = index + 1;
          const color = medalColor(pos);
          return (
            <View style={styles.rowWrap}>
              {/* Número de posición (medalla en el podio) */}
              <View style={[styles.rank, { backgroundColor: color }]}>
                <Text style={styles.rankText}>{pos}</Text>
              </View>

              <View style={styles.rowBody}>
                <AnimeRow anime={item} />
              </View>

              <View style={styles.actions}>
                <FavoriteButton
                  isActive={favoritos.ids.has(item.id)}
                  onToggle={() => favoritos.alternar(item.id)}
                  disabled={!user}
                />
                <Ionicons
                  name="star-outline"
                  size={20}
                  color="#FBBF24"
                  onPress={() => setAnimeScore(item)}
                  suppressHighlighting
                />
              </View>
            </View>
          );
        }}
      />

      {animeScore && (
        <ScoreModal
          visible
          titulo={animeScore.title}
          guardando={guardando}
          onSubmit={handlePuntuar}
          onClose={() => setAnimeScore(null)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 24,
  },
  centerTitle: { color: '#fff', fontSize: 16, fontWeight: '700' },
  centerText: { color: '#9CA3AF', fontSize: 13, textAlign: 'center' },
  list: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  header: {
    paddingTop: 14,
    paddingBottom: 6,
    gap: 2,
  },
  title: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '800',
  },
  subtitle: {
    color: '#6B7280',
    fontSize: 12,
  },
  rowWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  rank: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankText: {
    color: '#0A1628',
    fontSize: 13,
    fontWeight: '900',
  },
  rowBody: {
    flex: 1,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
});
