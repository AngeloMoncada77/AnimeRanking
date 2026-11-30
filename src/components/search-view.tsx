// Pestaña "Buscar": búsqueda de animes por título contra la API (GET /animes?q=).

import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { ScoreModal } from '@/components/ui/score-modal';
import { FavoriteButton } from '@/components/ui/favorite-button';
import { AnimeRow } from '@/components/ui/anime-row';
import { useAuth } from '@/context/AuthContext';
import { useFavoritos } from '@/hooks/use-favoritos';
import { mapAnime, type Anime } from '@/hooks/use-top-anime';
import { apiGet, apiPost } from '@/lib/api';

type Props = {
  onScored?: () => void;
};

export function SearchView({ onScored }: Props) {
  const { user } = useAuth();
  const favoritos = useFavoritos(user?.id_usuario);

  const [termino, setTermino] = useState('');
  const [resultados, setResultados] = useState<Anime[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [buscado, setBuscado] = useState(false);

  // Para el modal de puntuación.
  const [animeScore, setAnimeScore] = useState<Anime | null>(null);
  const [guardando, setGuardando] = useState(false);

  // Busca con "debounce": solo pide a la API 400 ms después de dejar de escribir.
  // Todo el setState vive dentro del callback del timer (asíncrono).
  useEffect(() => {
    const q = termino.trim();
    let cancelado = false;

    const timer = setTimeout(async () => {
      if (!q) {
        setResultados([]);
        setBuscado(false);
        setError(false);
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(false);
      try {
        const rows = await apiGet<unknown[]>(`/animes?q=${encodeURIComponent(q)}`);
        if (cancelado) return;
        setResultados(rows.map(mapAnime).filter((a) => a.image));
        setBuscado(true);
      } catch {
        if (!cancelado) {
          setError(true);
          setResultados([]);
        }
      } finally {
        if (!cancelado) setLoading(false);
      }
    }, 400);

    return () => {
      cancelado = true;
      clearTimeout(timer);
    };
  }, [termino]);

  // Guarda la puntuación (POST /puntuaciones) y cierra el modal.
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
      onScored?.();
    } catch {
      // El aviso se muestra abajo, junto a la lista.
      setError(true);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* --- Campo de búsqueda --- */}      <View style={styles.searchBox}>
        <Ionicons name="search" size={18} color="#9CA3AF" />
        <TextInput
          style={styles.input}
          value={termino}
          onChangeText={setTermino}
          placeholder="Buscar anime por título..."
          placeholderTextColor="#6B7280"
          autoCapitalize="none"
          returnKeyType="search"
        />
        {termino ? (
          <Ionicons
            name="close-circle"
            size={18}
            color="#6B7280"
            onPress={() => setTermino('')}
          />
        ) : null}
      </View>

      {loading && <Text style={styles.hint}>Buscando...</Text>}
      {error && (
        <Text style={styles.error}>No se pudo buscar. Revisa que la API esté corriendo.</Text>
      )}

      {/* --- Resultados --- */}
      <FlatList
        data={resultados}
        keyExtractor={(item) => String(item.id)}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          loading ? (
            <ActivityIndicator color="#22D3EE" style={{ marginTop: 32 }} />
          ) : (
            <View style={styles.empty}>
              <Ionicons name="telescope-outline" size={42} color="#6B7280" />
              <Text style={styles.emptyTitle}>
                {buscado ? 'Sin resultados' : 'Encuentra tu anime'}
              </Text>
              <Text style={styles.emptyText}>
                {buscado
                  ? 'Prueba con otro título.'
                  : 'Escribe el nombre de un anime para buscarlo en la base de datos.'}
              </Text>
            </View>
          )
        }
        renderItem={({ item }) => (
          <View style={styles.rowWrap}>
            <AnimeRow anime={item} />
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
        )}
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
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginHorizontal: 16,
    marginTop: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  input: {
    flex: 1,
    color: '#fff',
    fontSize: 15,
    padding: 0,
  },
  hint: {
    color: '#6B7280',
    fontSize: 12,
    fontStyle: 'italic',
    paddingHorizontal: 16,
    paddingTop: 10,
  },
  error: {
    color: '#F43F5E',
    fontSize: 12,
    paddingHorizontal: 16,
    paddingTop: 10,
  },
  list: {
    paddingHorizontal: 16,
    paddingBottom: 24,
    flexGrow: 1,
  },
  rowWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  empty: {
    alignItems: 'center',
    gap: 8,
    paddingTop: 56,
    paddingHorizontal: 24,
  },
  emptyTitle: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '800',
  },
  emptyText: {
    color: '#9CA3AF',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
  },
});
