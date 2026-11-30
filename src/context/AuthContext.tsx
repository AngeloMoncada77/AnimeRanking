// AuthContext: estado global de sesión de Pagina_anime.
// Se encarga de hablar con la API (n/api-anime) y guardar la sesión en el teléfono.

import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { Alert, Platform } from 'react-native';

// Datos del usuario logueado.
export interface User {
  id_usuario?: number;
  nombre: string;
  correo: string;
}

// Lo que el contexto ofrece al resto de la app.
interface AuthContextData {
  user: User | null;
  isLoading: boolean;
  login: (correo: string, contrasena: string) => Promise<boolean>;
  register: (nombre: string, correo: string, contrasena: string) => Promise<boolean>;
  logout: () => Promise<void>;
  updateUser: (data: Partial<User>) => Promise<void>;
}

// Llave para guardar/cargar la sesión en el teléfono.
const SESSION_KEY = '@pagina_anime_session';

// URLs posibles del backend. En celular no existe "localhost",
// por eso probamos varias hasta encontrar la que responda.
// Se exporta para que el hook use-top-anime también pueda usarlas.
export const getCandidateBaseUrls = (): string[] => {
  const list: string[] = [];

  // 1. URL de producción (definida con EXPO_PUBLIC_API_URL en EAS/Render).
  //    En el APK instalado en un celular real, esta es la que responde.
  const publicUrl = process.env.EXPO_PUBLIC_API_URL;
  if (publicUrl) list.push(publicUrl.replace(/\/+$/, ''));

  // IP de la máquina en la red local (la que usa Expo al correr en un celular)
  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri) {
    const ip = hostUri.split(':')[0];
    list.push(`http://${ip}:3000`);
  }

  if (Platform.OS === 'web') list.push('http://localhost:3000');
  if (Platform.OS === 'android') list.push('http://10.0.2.2:3000');

  list.push('http://localhost:3000');
  list.push('http://127.0.0.1:3000');

  return [...new Set(list)];
};

export const AuthContext = createContext({} as AuthContextData);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Al abrir la app, recuperamos la sesión guardada (si existe).
  useEffect(() => {
    const loadSession = async () => {
      try {
        const stored = await AsyncStorage.getItem(SESSION_KEY);
        if (stored) setUser(JSON.parse(stored));
      } catch (e) {
        console.error('Error cargando sesión:', e);
      } finally {
        setIsLoading(false);
      }
    };
    loadSession();
  }, []);

  // Intenta iniciar sesión contra la API hasta encontrar una URL que responda.
  const login = async (correo: string, contrasena: string): Promise<boolean> => {
    const baseUrls = getCandidateBaseUrls();
    let lastError: unknown = null;

    for (const baseUrl of baseUrls) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 4000);

        const response = await fetch(`${baseUrl}/usuarios/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ correo: correo.trim(), contrasena: contrasena.trim() }),
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        // Credenciales incorrectas (401) -> falsedirecto.
        if (!response.ok) return false;

        // Login correcto: guardamos los datos del usuario.
        const data = await response.json();
        const userData: User = {
          id_usuario: data.id_usuario,
          nombre: data.nombre,
          correo: data.correo,
        };

        setUser(userData);
        await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(userData));
        return true;
      } catch (err) {
        lastError = err;
        // Esta URL no respondió: probamos la siguiente.
        continue;
      }
    }

    // Ninguna URL respondió: el backend no está corriendo.
    console.error('Error de conexión con la API:', lastError);
    Alert.alert(
      'Error de conexión',
      'No se pudo contactar la API. Verifica que api-anime esté corriendo (npm run start).',
    );
    return false;
  };

  // Crea una cuenta nueva en la base de datos (POST /usuarios/registro).
  const register = async (nombre: string, correo: string, contrasena: string): Promise<boolean> => {
    for (const baseUrl of getCandidateBaseUrls()) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 4000);

        const response = await fetch(`${baseUrl}/usuarios/registro`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            nombre: nombre.trim(),
            correo: correo.trim(),
            contrasena: contrasena.trim(),
          }),
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        // Correo repetido -> aviso y no avanza.
        if (response.status === 409) {
          Alert.alert('Atención', 'Ese correo ya está registrado.');
          return false;
        }
        // Campos faltantes u otro problema de los datos.
        if (!response.ok) {
          Alert.alert('Error', 'Datos inválidos. Verifica los campos.');
          return false;
        }

        await response.json();
        return true;
      } catch {
        // Esta URL no respondió: probamos la siguiente.
        continue;
      }
    }

    Alert.alert(
      'Error de conexión',
      'No se pudo contactar la API. Verifica que esté corriendo.',
    );
    return false;
  };

  // Cierra la sesión y borra la guardada.
  const logout = async () => {
    setUser(null);
    await AsyncStorage.removeItem(SESSION_KEY);
  };

  // Actualiza datos del usuario (ej: nombre desde el perfil)
  // y los vuelve a guardar en el teléfono.
  const updateUser = async (data: Partial<User>) => {
    if (!user) return;
    const updated: User = { ...user, ...data };
    setUser(updated);
    await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(updated));
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

// Hook cómodo para usar el contexto: const { login } = useAuth();
export const useAuth = () => useContext(AuthContext);
