import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { getCandidateBaseUrls, useAuth } from '@/context/AuthContext';

// Tipos de lo que devuelve GET /usuarios/:id
type Favorito = {
  id_favorito: number;
  id_anime: number;
  titulo: string;
  imagen: string;
  puntaje: number | null;
};

type Puntuacion = {
  id_puntuacion: number;
  id_anime: number;
  titulo: string;
  imagen: string;
  puntaje: number;
  comentario: string | null;
  fecha: string;
};

type Perfil = {
  id_usuario: number;
  nombre: string;
  correo: string;
  favoritos: Favorito[];
  puntuaciones: Puntuacion[];
};

type Props = {
  onLogout: () => void;
};

// Pantalla de Perfil: lee los datos del usuario desde la base de datos
// (a través de la API) y permite editar el nombre.
export function ProfileView({ onLogout }: Props) {
  const { user, updateUser } = useAuth();

  const [perfil, setPerfil] = useState<Perfil | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [nombreEdit, setNombreEdit] = useState('');
  const [guardando, setGuardando] = useState(false);

  // Trae el perfil completo desde la API / base de datos.
  const cargarPerfil = async () => {
    if (!user?.id_usuario) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(false);

    for (const baseUrl of getCandidateBaseUrls()) {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 4000);

        const res = await fetch(`${baseUrl}/usuarios/${user.id_usuario}`, {
          signal: controller.signal,
        });
        clearTimeout(timer);

        if (!res.ok) continue;

        const data: Perfil = await res.json();
        setPerfil(data);
        setNombreEdit(data.nombre);
        setLoading(false);
        return;
      } catch {
        continue;
      }
    }

    setError(true);
    setLoading(false);
  };

  useEffect(() => {
    // Es intencional cargar el perfil al entrar o cuando cambia el usuario.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    cargarPerfil();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id_usuario]);

  // Guarda el nombre nuevo en la base de datos (PUT /usuarios/:id).
  const handleGuardar = async () => {
    if (!nombreEdit.trim()) {
      Alert.alert('Atención', 'El nombre no puede quedar vacío.');
      return;
    }
    if (!user?.id_usuario) return;

    setGuardando(true);
    let guardado = false;

    for (const baseUrl of getCandidateBaseUrls()) {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 4000);

        const res = await fetch(`${baseUrl}/usuarios/${user.id_usuario}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ nombre: nombreEdit.trim() }),
          signal: controller.signal,
        });
        clearTimeout(timer);

        if (!res.ok) continue;

        const data = await res.json();
        // Actualiza también la sesión guardada en el teléfono.
        await updateUser({ nombre: data.nombre });
        setPerfil((p) => (p ? { ...p, nombre: data.nombre } : p));
        guardado = true;
        break;
      } catch {
        continue;
      }
    }

    setGuardando(false);

    if (guardado) {
      Alert.alert('Listo ✅', 'Tu nombre se actualizó en la base de datos.');
    } else {
      Alert.alert('Error', 'No se pudo guardar. Verifica que la API esté corriendo.');
    }
  };

  // Inicial del avatar.
  const inicial = (perfil?.nombre ?? user?.nombre ?? '?').charAt(0).toUpperCase();

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#22D3EE" />
        <Text style={styles.centerText}>Cargando tu perfil...</Text>
      </View>
    );
  }

  if (error || !perfil) {
    return (
      <View style={styles.center}>
        <Ionicons name="cloud-offline-outline" size={48} color="#6B7280" />
        <Text style={styles.centerTitle}>No se pudo cargar tu perfil</Text>
        <Text style={styles.centerText}>Revisa que la API esté corriendo.</Text>
        <Pressable style={styles.retryBtn} onPress={cargarPerfil}>
          <Text style={styles.retryText}>Reintentar</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={styles.scroll}
      showsVerticalScrollIndicator={false}>
      {/* --- Cabecera con avatar --- */}
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{inicial}</Text>
        </View>
        <Text style={styles.nombre}>{perfil.nombre}</Text>
        <Text style={styles.correo}>{perfil.correo}</Text>
        <View style={styles.badge}>
          <Ionicons name="shield-checkmark" size={12} color="#22D3EE" />
          <Text style={styles.badgeText}>Datos desde la base de datos</Text>
        </View>
      </View>

      {/* --- Editar nombre --- */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Mis datos</Text>

        <Text style={styles.label}>Nombre</Text>
        <TextInput
          style={styles.input}
          value={nombreEdit}
          onChangeText={setNombreEdit}
          placeholder="Tu nombre"
          placeholderTextColor="#6B7280"
        />

        <Pressable
          style={[styles.saveBtn, guardando && styles.saveBtnDisabled]}
          onPress={handleGuardar}
          disabled={guardando}>
          {guardando ? (
            <ActivityIndicator color="#0A1628" size="small" />
          ) : (
            <>
              <Ionicons name="save-outline" size={16} color="#0A1628" />
              <Text style={styles.saveText}>Guardar cambios</Text>
            </>
          )}
        </Pressable>
      </View>

      {/* --- Favoritos --- */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>Mis favoritos</Text>
          <Text style={styles.count}>{perfil.favoritos.length}</Text>
        </View>

        {perfil.favoritos.length === 0 ? (
          <Text style={styles.vacio}>Aún no tienes favoritos.</Text>
        ) : (
          perfil.favoritos.map((fav) => (
            <View key={fav.id_favorito} style={styles.row}>
              <Ionicons name="heart" size={16} color="#F43F5E" />
              <Text style={styles.rowText} numberOfLines={1}>
                {fav.titulo}
              </Text>
            </View>
          ))
        )}
      </View>

      {/* --- Puntuaciones --- */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>Mis puntuaciones</Text>
          <Text style={styles.count}>{perfil.puntuaciones.length}</Text>
        </View>

        {perfil.puntuaciones.length === 0 ? (
          <Text style={styles.vacio}>Aún no has puntuado animes.</Text>
        ) : (
          perfil.puntuaciones.map((pun) => (
            <View key={pun.id_puntuacion} style={styles.row}>
              <View style={styles.starscore}>
                <Text style={styles.starscoreText}>{pun.puntaje}</Text>
              </View>
              <View style={styles.rowBody}>
                <Text style={styles.rowText} numberOfLines={1}>
                  {pun.titulo}
                </Text>
                {pun.comentario ? (
                  <Text style={styles.comentario} numberOfLines={2}>
                    {pun.comentario}
                  </Text>
                ) : null}
              </View>
            </View>
          ))
        )}
      </View>

      {/* --- Cerrar sesión --- */}
      <Pressable style={styles.logoutBtn} onPress={onLogout}>
        <Ionicons name="log-out-outline" size={18} color="#F43F5E" />
        <Text style={styles.logoutText}>Cerrar sesión</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    padding: 20,
    paddingBottom: 32,
    gap: 16,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    padding: 24,
  },
  centerTitle: { color: '#fff', fontSize: 16, fontWeight: '700' },
  centerText: { color: '#9CA3AF', fontSize: 13, textAlign: 'center' },
  retryBtn: {
    marginTop: 8,
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: '#22D3EE',
  },
  retryText: { color: '#0A1628', fontWeight: '800', fontSize: 14 },

  header: { alignItems: 'center', gap: 6, paddingTop: 8 },
  avatar: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: '#0EA5E9',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  avatarText: { color: '#fff', fontSize: 34, fontWeight: '800' },
  nombre: { color: '#fff', fontSize: 22, fontWeight: '800', marginTop: 6 },
  correo: { color: '#9CA3AF', fontSize: 14 },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(34,211,238,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(34,211,238,0.3)',
  },
  badgeText: { color: '#22D3EE', fontSize: 11, fontWeight: '600' },

  card: {
    backgroundColor: 'rgba(15,23,42,0.7)',
    borderRadius: 18,
    padding: 16,
    gap: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { color: '#fff', fontSize: 15, fontWeight: '700' },
  count: {
    color: '#0A1628',
    backgroundColor: '#22D3EE',
    fontSize: 12,
    fontWeight: '800',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    overflow: 'hidden',
  },
  label: { color: '#9CA3AF', fontSize: 12, fontWeight: '600' },
  input: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: '#fff',
    fontSize: 15,
  },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#22D3EE',
    borderRadius: 999,
    paddingVertical: 13,
    marginTop: 4,
  },
  saveBtnDisabled: { opacity: 0.6 },
  saveText: { color: '#0A1628', fontWeight: '800', fontSize: 14 },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.06)',
  },
  rowBody: { flex: 1 },
  rowText: { color: '#E5E7EB', fontSize: 14, flex: 1 },
  comentario: { color: '#6B7280', fontSize: 12, marginTop: 2 },
  starscore: {
    minWidth: 32,
    height: 26,
    borderRadius: 8,
    backgroundColor: '#22D3EE',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  starscoreText: { color: '#0A1628', fontWeight: '900', fontSize: 13 },
  vacio: { color: '#6B7280', fontSize: 13, fontStyle: 'italic' },

  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: 'rgba(244,63,94,0.4)',
    backgroundColor: 'rgba(244,63,94,0.1)',
    borderRadius: 999,
    paddingVertical: 13,
    marginTop: 4,
  },
  logoutText: { color: '#F43F5E', fontWeight: '700', fontSize: 14 },
});
