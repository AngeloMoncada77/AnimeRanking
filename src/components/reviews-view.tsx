// Pestaña "Reseñas": feed de las últimas puntuaciones (GET /puntuaciones),
// con el usuario, el anime, la nota y el comentario.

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
import { Image } from 'expo-image';

import { apiGet } from '@/lib/api';

type Resena = {
  id_puntuacion: number;
  id_usuario: number;
  usuario: string;
  id_anime: number;
  titulo: string;
  imagen: string;
  puntaje: number;
  comentario: string | null;
  fecha: string;
};

// Fecha legible en español (hace 2 h, ayer, 3 nov...).
function fechaRelativa(iso: string): string {
  const fecha = new Date(iso);
  const diffMs = Date.now() - fecha.getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'ahora';
  if (mins < 60) return `hace ${mins} min`;
  const horas = Math.floor(mins / 60);
  if (horas < 24) return `hace ${horas} h`;
  const dias = Math.floor(horas / 24);
  if (dias === 1) return 'ayer';
  if (dias < 7) return `hace ${dias} días`;
  return fecha.toLocaleDateString('es-CO', { day: 'numeric', month: 'short' });
}

export function ReviewsView() {
  const [resenas, setResenas] = useState<Resena[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(false);

  const cargar = useCallback(async () => {
    try {
      const rows = await apiGet<Resena[]>('/puntuaciones?limit=30');
      setResenas(rows);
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
    apiGet<Resena[]>('/puntuaciones?limit=30')
      .then((rows) => {
        setResenas(rows);
        setError(false);
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#22D3EE" />
        <Text style={styles.centerText}>Cargando reseñas...</Text>
      </View>
    );
  }

  if (error && resenas.length === 0) {
    return (
      <View style={styles.center}>
        <Ionicons name="cloud-offline-outline" size={46} color="#6B7280" />
        <Text style={styles.centerTitle}>No se pudieron cargar las reseñas</Text>
        <Text style={styles.centerText}>Revisa que la API esté corriendo.</Text>
      </View>
    );
  }

  return (
    <FlatList
      data={resenas}
      keyExtractor={(item) => String(item.id_puntuacion)}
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
          <Text style={styles.title}>Reseñas recientes</Text>
          <Text style={styles.subtitle}>Lo que calificó la comunidad</Text>
        </View>
      }
      ListEmptyComponent={
        <View style={styles.empty}>
          <Ionicons name="chatbubble-ellipses-outline" size={44} color="#6B7280" />
          <Text style={styles.emptyTitle}>Aún no hay reseñas</Text>
          <Text style={styles.emptyText}>
            Sé el primero en puntuar un anime desde las pestañas Buscar o Rankings.
          </Text>
        </View>
      }
      renderItem={({ item }) => (
        <View style={styles.card}>
          <View style={styles.cardHead}>
            {item.imagen ? (
              <Image source={{ uri: item.imagen }} style={styles.thumb} contentFit="cover" />
            ) : (
              <View style={[styles.thumb, styles.thumbFallback]}>
                <Ionicons name="film-outline" size={18} color="#6B7280" />
              </View>
            )}

            <View style={styles.cardInfo}>
              <Text style={styles.animeTitle} numberOfLines={1}>
                {item.titulo}
              </Text>
              <Text style={styles.userLine} numberOfLines={1}>
                <Ionicons name="person-circle-outline" size={13} color="#6B7280" />{' '}
                {item.usuario} · {fechaRelativa(item.fecha)}
              </Text>
            </View>

            {/* Nota destacada */}
            <View style={styles.score}>
              <Text style={styles.scoreText}>{item.puntaje}</Text>
            </View>
          </View>

          {item.comentario ? (
            <Text style={styles.comentario}>{item.comentario}</Text>
          ) : null}
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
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
    flexGrow: 1,
  },
  header: {
    paddingTop: 14,
    paddingBottom: 8,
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
  card: {
    backgroundColor: 'rgba(15,23,42,0.7)',
    borderRadius: 16,
    padding: 12,
    gap: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    marginBottom: 10,
  },
  cardHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  thumb: {
    width: 46,
    height: 64,
    borderRadius: 8,
    backgroundColor: '#111827',
  },
  thumbFallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardInfo: {
    flex: 1,
    gap: 3,
  },
  animeTitle: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  userLine: {
    color: '#6B7280',
    fontSize: 12,
  },
  score: {
    minWidth: 38,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#22D3EE',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  scoreText: {
    color: '#0A1628',
    fontSize: 15,
    fontWeight: '900',
  },
  comentario: {
    color: '#D1D5DB',
    fontSize: 13,
    lineHeight: 19,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.06)',
    paddingTop: 8,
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
