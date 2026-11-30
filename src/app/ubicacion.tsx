// Pantalla de Ubicación GPS.
// Adaptada del LocationScreen del profesor a Expo Router y al tema de la app.
// Muestra las coordenadas actuales, la dirección y permite abrir Google Maps.

import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function UbicacionScreen() {
  // Estados de la pantalla: carga, error, permiso y datos de ubicación.
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [permisoDenegado, setPermisoDenegado] = useState(false);
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [address, setAddress] = useState<Location.LocationGeocodedAddress | null>(null);

  // Obtiene la ubicación actual del dispositivo.
  // useCallback evita que la función cambie en cada render y que el useEffect
  // se ejecute en bucle.
  const obtenerUbicacion = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMsg(null);
      setPermisoDenegado(false);

      // 1. Verificar si el GPS del teléfono está encendido.
      const serviciosActivos = await Location.hasServicesEnabledAsync();
      if (!serviciosActivos) {
        setErrorMsg(
          'El GPS de tu dispositivo está apagado. Activa la ubicación en los ajustes o en la barra de notificaciones.',
        );
        return;
      }

      // 2. Pedir permiso de ubicación al usuario.
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setPermisoDenegado(true);
        setErrorMsg(
          'Permiso de ubicación denegado. Para usar esta función, concede permisos de ubicación en los ajustes de la aplicación.',
        );
        return;
      }

      // 3. Obtener las coordenadas GPS actuales.
      const posicionActual = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      setLocation(posicionActual);

      // 4. Convertir las coordenadas en una dirección legible.
      // Si falla (por ejemplo, sin internet), las coordenadas siguen siendo válidas.
      try {
        const respuestaGeocodificacion = await Location.reverseGeocodeAsync({
          latitude: posicionActual.coords.latitude,
          longitude: posicionActual.coords.longitude,
        });

        if (respuestaGeocodificacion.length > 0) {
          setAddress(respuestaGeocodificacion[0]);
        }
      } catch (geocodeError) {
        console.warn('No se pudo obtener la dirección legible:', geocodeError);
      }
    } catch (err) {
      // Cualquier otro error del GPS se muestra en pantalla.
      const mensaje =
        err instanceof Error
          ? err.message
          : 'Ocurrió un error al acceder al GPS. Verifica tu señal y vuelve a intentar.';
      setErrorMsg(mensaje);
    } finally {
      setLoading(false);
    }
  }, []);

  // Al entrar a la pantalla se pide la ubicación automáticamente.
  useEffect(() => {
    // La regla detecta el setState inicial de la función, pero aquí es
    // intencional: queremos pedir la ubicación al abrir la pantalla.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    obtenerUbicacion();
  }, [obtenerUbicacion]);

  // Abre las coordenadas en Google Maps (app o navegador).
  const abrirEnGoogleMaps = async () => {
    if (!location) return;

    const { latitude, longitude } = location.coords;
    const url = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;

    try {
      const soportado = await Linking.canOpenURL(url);
      if (soportado) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Error', 'No se puede abrir el navegador o la aplicación de mapas.');
      }
    } catch (err) {
      console.error('Error al abrir Google Maps:', err);
    }
  };

  // Abre los ajustes del sistema para que el usuario active el permiso.
  const abrirAjustes = async () => {
    try {
      await Linking.openSettings();
    } catch (err) {
      console.error('No se pudieron abrir los ajustes:', err);
    }
  };

  // Vuelve al home. Si se entró directo a esta ruta, reemplaza por /home.
  const volver = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/home');
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.container}>
          {/* --- Encabezado con botón para volver --- */}
          <View style={styles.header}>
            <Pressable style={styles.backButton} onPress={volver} hitSlop={8}>
              <Ionicons name="arrow-back" size={18} color="#22D3EE" />
              <Text style={styles.backButtonText}>Volver</Text>
            </Pressable>
            <Text style={styles.title}>Ubicación GPS</Text>
            <Text style={styles.subtitle}>Geolocalización del dispositivo</Text>
          </View>

          {/* --- Estado de carga --- */}
          {loading && (
            <View style={styles.card}>
              <ActivityIndicator size="large" color="#22D3EE" />
              <Text style={styles.loadingText}>Conectando con el GPS...</Text>
              <Text style={styles.loadingSubtext}>Obteniendo satélites y coordenadas de red</Text>
            </View>
          )}

          {/* --- Error o permiso denegado --- */}
          {!loading && errorMsg && (
            <View style={[styles.card, styles.errorCard]}>
              <Text style={styles.errorTitle}>⚠️ Atención de ubicación</Text>
              <Text style={styles.errorText}>{errorMsg}</Text>

              <Pressable style={styles.retryButton} onPress={obtenerUbicacion}>
                <Text style={styles.retryButtonText}>Reintentar conexión GPS</Text>
              </Pressable>

              {/* Solo se muestra si el usuario negó el permiso. */}
              {permisoDenegado && (
                <Pressable style={styles.settingsButton} onPress={abrirAjustes}>
                  <Ionicons name="settings-outline" size={16} color="#22D3EE" />
                  <Text style={styles.settingsButtonText}>Abrir ajustes</Text>
                </Pressable>
              )}
            </View>
          )}

          {/* --- Datos de ubicación --- */}
          {!loading && location && (
            <>
              {/* Tarjeta de coordenadas */}
              <View style={styles.card}>
                <View style={styles.badgeContainer}>
                  <View style={styles.liveDot} />
                  <Text style={styles.badgeText}>SEÑAL GPS ACTIVA</Text>
                </View>

                <View style={styles.dataRow}>
                  <Text style={styles.dataLabel}>Latitud:</Text>
                  <Text style={styles.dataValue}>{location.coords.latitude.toFixed(6)}°</Text>
                </View>

                <View style={styles.dataRow}>
                  <Text style={styles.dataLabel}>Longitud:</Text>
                  <Text style={styles.dataValue}>{location.coords.longitude.toFixed(6)}°</Text>
                </View>

                <View style={styles.dataRow}>
                  <Text style={styles.dataLabel}>Precisión:</Text>
                  <Text style={styles.dataValue}>
                    {location.coords.accuracy !== null
                      ? `±${location.coords.accuracy.toFixed(1)} metros`
                      : 'No disponible'}
                  </Text>
                </View>

                {/* La altitud no siempre está disponible. */}
                {location.coords.altitude !== null && (
                  <View style={styles.dataRow}>
                    <Text style={styles.dataLabel}>Altitud:</Text>
                    <Text style={styles.dataValue}>
                      {location.coords.altitude.toFixed(1)} m sobre el nivel del mar
                    </Text>
                  </View>
                )}
              </View>

              {/* Tarjeta de dirección (solo si se pudo geocodificar) */}
              {address && (
                <View style={styles.card}>
                  <Text style={styles.cardSectionTitle}>📍 Dirección detectada</Text>

                  {address.street && (
                    <View style={styles.dataRow}>
                      <Text style={styles.dataLabel}>Vía / Calle:</Text>
                      <Text style={styles.dataValue}>{address.street}</Text>
                    </View>
                  )}

                  {address.district && (
                    <View style={styles.dataRow}>
                      <Text style={styles.dataLabel}>Barrio / Distrito:</Text>
                      <Text style={styles.dataValue}>{address.district}</Text>
                    </View>
                  )}

                  {address.city && (
                    <View style={styles.dataRow}>
                      <Text style={styles.dataLabel}>Ciudad:</Text>
                      <Text style={styles.dataValue}>{address.city}</Text>
                    </View>
                  )}

                  {address.region && (
                    <View style={styles.dataRow}>
                      <Text style={styles.dataLabel}>Departamento / Región:</Text>
                      <Text style={styles.dataValue}>{address.region}</Text>
                    </View>
                  )}

                  {address.country && (
                    <View style={styles.dataRow}>
                      <Text style={styles.dataLabel}>País:</Text>
                      <Text style={styles.dataValue}>{address.country}</Text>
                    </View>
                  )}
                </View>
              )}

              {/* Botones de acción */}
              <View style={styles.actionsContainer}>
                <Pressable style={styles.mapsButton} onPress={abrirEnGoogleMaps}>
                  <Ionicons name="map-outline" size={18} color="#fff" />
                  <Text style={styles.mapsButtonText}>Ver en Google Maps</Text>
                </Pressable>

                <Pressable style={styles.refreshButton} onPress={obtenerUbicacion}>
                  <Ionicons name="refresh-outline" size={18} color="#CBD5E1" />
                  <Text style={styles.refreshButtonText}>Actualizar coordenadas</Text>
                </Pressable>
              </View>
            </>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#0A1628',
  },
  scroll: {
    flexGrow: 1,
    paddingVertical: 24,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  container: {
    width: '100%',
    maxWidth: 480,
  },
  header: {
    marginBottom: 24,
    alignItems: 'center',
  },
  backButton: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 10,
    marginBottom: 16,
  },
  backButtonText: {
    color: '#22D3EE',
    fontSize: 14,
    fontWeight: '600',
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: '#fff',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 13,
    color: '#9CA3AF',
    textAlign: 'center',
    marginTop: 4,
  },
  card: {
    backgroundColor: 'rgba(15,23,42,0.7)',
    borderRadius: 18,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  cardSectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#22D3EE',
    marginBottom: 12,
  },
  badgeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(34,211,238,0.12)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    alignSelf: 'flex-start',
    marginBottom: 14,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#22C55E',
    marginRight: 6,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#22D3EE',
    letterSpacing: 0.5,
  },
  dataRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.08)',
  },
  dataLabel: {
    fontSize: 14,
    color: '#9CA3AF',
    fontWeight: '500',
  },
  dataValue: {
    fontSize: 14,
    color: '#F1F5F9',
    fontWeight: '700',
    maxWidth: '60%',
    textAlign: 'right',
  },
  loadingText: {
    color: '#F1F5F9',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 16,
  },
  loadingSubtext: {
    color: '#9CA3AF',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 6,
  },
  errorCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#F43F5E',
  },
  errorTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#F87171',
    marginBottom: 8,
  },
  errorText: {
    fontSize: 14,
    color: '#CBD5E1',
    lineHeight: 20,
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: '#0EA5E9',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  retryButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },
  settingsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 10,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(34,211,238,0.4)',
    backgroundColor: 'rgba(34,211,238,0.08)',
  },
  settingsButtonText: {
    color: '#22D3EE',
    fontWeight: '700',
    fontSize: 14,
  },
  actionsContainer: {
    gap: 12,
    marginTop: 6,
  },
  mapsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#0EA5E9',
    paddingVertical: 14,
    borderRadius: 999,
  },
  mapsButtonText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 16,
  },
  refreshButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    paddingVertical: 13,
    borderRadius: 999,
  },
  refreshButtonText: {
    color: '#CBD5E1',
    fontWeight: '600',
    fontSize: 15,
  },
});
