import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { TabBar, type TabName } from '@/components/tab-bar';
import { TopBar } from '@/components/top-bar';
import { ProfileView } from '@/components/profile-view';
import { SearchView } from '@/components/search-view';
import { RankingsView } from '@/components/rankings-view';
import { ReviewsView } from '@/components/reviews-view';
import { AnimeCard } from '@/components/ui/anime-card';
import { AnimeRow } from '@/components/ui/anime-row';
import { FavoriteButton } from '@/components/ui/favorite-button';
import { useAuth } from '@/context/AuthContext';
import { useFavoritos } from '@/hooks/use-favoritos';
import { useTopAnime } from '@/hooks/use-top-anime';

export default function HomeScreen() {
  const { animes, loading, usingFallback } = useTopAnime(12);
  const [tab, setTab] = useState<TabName>('inicio');
  const [genreFilter, setGenreFilter] = useState<string | null>(null);

  // Géneros únicos de los animes cargados (para el menú "Por Géneros").
  const generos = useMemo(() => {
    const set = new Set<string>();
    for (const anime of animes) {
      for (const genero of anime.genres.split(',')) {
        const limpio = genero.trim();
        if (limpio) set.add(limpio);
      }
    }
    return Array.from(set).sort();
  }, [animes]);

  // Lista de "Nuevos Rankings" con el filtro de género aplicado (si hay).
  const lista = useMemo(
    () =>
      genreFilter
        ? animes.filter((a) => a.genres.toLowerCase().includes(genreFilter.toLowerCase()))
        : animes,
    [animes, genreFilter],
  );

  // Abre el menú de géneros (diálogo nativo del sistema).
  const abrirGeneros = () => {
    Alert.alert('Filtrar por género', 'Elige un género para la lista de Nuevos Rankings', [
      { text: 'Todos', onPress: () => setGenreFilter(null) },
      ...generos.map((g) => ({ text: g, onPress: () => setGenreFilter(g) })),
      { text: 'Cancelar', style: 'cancel' },
    ]);
  };

  // Sesión: si no hay usuario logueado, no se puede ver el home.
  const { user, isLoading, logout } = useAuth();

  // Favoritos del usuario (corazones de la lista de inicio).
  const favoritos = useFavoritos(user?.id_usuario);

  useEffect(() => {
    if (!isLoading && !user) router.replace('/');
  }, [isLoading, user]);

  // Cierra la sesión y regresa al login.
  const handleLogout = async () => {
    await logout();
    router.replace('/');
  };

  // Cabecera de la lista: buscador + logo + sección Top de la Semana.
  const Header = (
    <View style={styles.header}>
      <TopBar
        onSearchPress={() => setTab('buscar')}
        onProfilePress={() => setTab('perfil')}
        onOptionsPress={() => setTab('rankings')}
      />

      <Text style={styles.sectionTitle}>Top de la Semana</Text>

      <FlatList
        horizontal
        data={animes.slice(0, 8)}
        keyExtractor={(item) => String(item.id)}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.carousel}
        renderItem={({ item, index }) => <AnimeCard anime={item} rank={index + 1} />}
      />

      {loading ? (
        <Text style={styles.offlineNote}>Actualizando top...</Text>
      ) : (
        usingFallback && (
          <Text style={styles.offlineNote}>
            No se pudo cargar el top — revisa que la API esté corriendo
          </Text>
        )
      )}

      {/* Título de la sección de la lista */}
      <View style={styles.listHeader}>
        <Text style={styles.listTitle}>Nuevos Rankings</Text>
        <Pressable
          style={({ pressed }) => [styles.genreLink, pressed && styles.pressed]}
          onPress={abrirGeneros}
          accessibilityRole="button"
          accessibilityLabel="Filtrar por género">
          <Text style={[styles.genreLinkText, genreFilter && styles.genreLinkActive]}>
            {genreFilter ?? 'Por Géneros'}
          </Text>
          <Ionicons
            name={genreFilter ? 'close-circle' : 'chevron-forward'}
            size={16}
            color={genreFilter ? '#22D3EE' : '#9CA3AF'}
          />
        </Pressable>
      </View>
    </View>
  );

  return (
    <View style={styles.root}>
      <SafeAreaView style={styles.safe} edges={['top']}>
        {tab === 'inicio' ? (
          <FlatList
            data={lista}
            keyExtractor={(item) => String(item.id)}
            ListHeaderComponent={Header}
            ListEmptyComponent={
              loading ? undefined : (
                <Text style={styles.empty}>
                  {genreFilter
                    ? `No hay animes del género "${genreFilter}".`
                    : 'No se pudieron cargar los animes.'}
                </Text>
              )
            }
            renderItem={({ item }) => (
              <View style={styles.rowWrap}>
                <View style={styles.rowBody}>
                  <AnimeRow anime={item} />
                </View>
                <FavoriteButton
                  isActive={favoritos.ids.has(item.id)}
                  onToggle={() => favoritos.alternar(item.id)}
                  disabled={!user}
                />
              </View>
            )}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            ListFooterComponent={
              <View style={styles.footer}>
                {/* Sesión activa + acciones del usuario */}
                <Text style={styles.sessionText}>
                  Sesión de: {user?.nombre ?? user?.correo}
                </Text>

                {/* Los dos botones que pide el profesor: ubicación y cerrar sesión */}
                <View style={styles.footerActions}>
                  <Pressable
                    style={styles.locationBtn}
                    onPress={() => router.push('/ubicacion')}>
                    <Ionicons name="location-outline" size={16} color="#22D3EE" />
                    <Text style={styles.locationText}>Ver ubicación</Text>
                  </Pressable>

                  <Pressable style={styles.logoutBtn} onPress={handleLogout}>
                    <Ionicons name="log-out-outline" size={16} color="#9CA3AF" />
                    <Text style={styles.logoutText}>Cerrar sesión</Text>
                  </Pressable>
                </View>
              </View>
            }
          />
        ) : tab === 'perfil' ? (
          // Pestaña Perfil: muestra los datos del usuario desde la base de datos.
          <ProfileView onLogout={handleLogout} />
        ) : tab === 'buscar' ? (
          // Pestaña Buscar: búsqueda por título contra la API.
          <SearchView />
        ) : tab === 'rankings' ? (
          // Pestaña Rankings: top completo con favoritos y puntuación.
          <RankingsView />
        ) : (
          // Pestaña Reseñas: feed de las últimas puntuaciones.
          <ReviewsView />
        )}
      </SafeAreaView>

      <TabBar active={tab} onChange={setTab} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#0A1628',
  },
  safe: {
    flex: 1,
  },
  header: {
    paddingBottom: 8,
  },
  sectionTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '800',
    marginTop: 18,
    marginBottom: 12,
    paddingHorizontal: 16,
  },
  listTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '800',
  },
  carousel: {
    paddingHorizontal: 16,
    gap: 12,
  },
  offlineNote: {
    color: '#6B7280',
    fontSize: 11,
    fontStyle: 'italic',
    paddingHorizontal: 16,
    marginTop: 8,
  },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 20,
    marginBottom: 4,
    paddingHorizontal: 16,
  },
  genreLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  genreLinkText: {
    color: '#9CA3AF',
    fontSize: 14,
    fontWeight: '600',
  },
  genreLinkActive: {
    color: '#22D3EE',
  },
  pressed: {
    opacity: 0.6,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  empty: {
    color: '#9CA3AF',
    textAlign: 'center',
    marginTop: 24,
    fontSize: 14,
  },
  footer: {
    alignItems: 'center',
    gap: 8,
    paddingTop: 16,
    marginTop: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.08)',
  },
  sessionText: {
    color: '#6B7280',
    fontSize: 12,
  },
  footerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    flexWrap: 'wrap',
  },
  locationBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(34,211,238,0.4)',
    backgroundColor: 'rgba(34,211,238,0.1)',
  },
  locationText: {
    color: '#22D3EE',
    fontSize: 13,
    fontWeight: '600',
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  logoutText: {
    color: '#9CA3AF',
    fontSize: 13,
    fontWeight: '600',
  },
  rowWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  rowBody: {
    flex: 1,
  },
});
