import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppInput } from '@/components/ui/app-input';
import { useAuth } from '@/context/AuthContext';

// Pantalla de Registro: crea una cuenta nueva en la base de datos
// (a través de la API: POST /usuarios/registro).
export default function RegistroScreen() {
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register, login } = useAuth();

  const handleRegistro = async () => {
    // 1. Campos vacíos
    if (!nombre.trim() || !correo.trim() || !contrasena.trim() || !confirmar.trim()) {
      Alert.alert('Atención', 'Complete todos los campos.');
      return;
    }

    // 2. Las contraseñas deben coincidir
    if (contrasena !== confirmar) {
      Alert.alert('Atención', 'Las contraseñas no coinciden.');
      return;
    }

    setIsSubmitting(true);

    // 3. Creamos la cuenta en la base de datos
    const creada = await register(nombre, correo, contrasena);
    setIsSubmitting(false);
    if (!creada) return; // register ya mostró el aviso del problema

    // 4. Entra directo con la cuenta nueva (auto login)
    const logged = await login(correo, contrasena);
    if (logged) {
      router.replace('/home');
    } else {
      // La cuenta sí existe, pero falló el login (ej: API lenta).
      Alert.alert('Listo ✅', 'Tu cuenta fue creada. Ahora inicia sesión.');
      router.replace('/');
    }
  };

  return (
    <LinearGradient colors={['#000000', '#024763fb']} style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.flex}>
          <ScrollView
            contentContainerStyle={styles.scroll}
            keyboardShouldPersistTaps="handled">
            {/* --- Logo y bienvenida --- */}
            <View style={styles.header}>
              <Text style={styles.logo}>
                Anime<Text style={styles.logoAccent}>Ranking</Text>
              </Text>
              <Text style={styles.welcome}>Crea tu cuenta</Text>
              <Text style={styles.welcomeSub}>
                Únete y guarda tus animes favoritos
              </Text>
            </View>

            {/* --- Tarjeta glass con el formulario --- */}
            <BlurView intensity={40} tint="dark" style={styles.card}>
              <AppInput
                placeholder="Nombre"
                icon="person-outline"
                value={nombre}
                onChangeText={setNombre}
              />
              <AppInput
                placeholder="Correo electrónico"
                icon="mail-outline"
                value={correo}
                onChangeText={setCorreo}
                keyboardType="email-address"
              />
              <AppInput
                placeholder="Contraseña"
                icon="lock-closed-outline"
                value={contrasena}
                onChangeText={setContrasena}
                isPassword
              />
              <AppInput
                placeholder="Confirmar contraseña"
                icon="lock-closed-outline"
                value={confirmar}
                onChangeText={setConfirmar}
                isPassword
              />

              <Pressable
                style={[styles.buttonWrapper, isSubmitting && styles.buttonDisabled]}
                onPress={handleRegistro}
                disabled={isSubmitting}>
                <LinearGradient
                  colors={['#22D3EE', '#0EA5E9']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.button}>
                  {isSubmitting ? (
                    <ActivityIndicator color="#0A1628" />
                  ) : (
                    <Text style={styles.buttonText}>Registrarme</Text>
                  )}
                </LinearGradient>
              </Pressable>

              {/* Volver al login */}
              <Pressable style={styles.backBtn} onPress={() => router.replace('/')}>
                <Ionicons name="arrow-back" size={16} color="#9CA3AF" />
                <Text style={styles.backText}>¿Ya tienes cuenta? Inicia sesión</Text>
              </Pressable>
            </BlurView>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  flex: { flex: 1 },
  safeArea: { flex: 1 },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 32,
    gap: 24,
  },
  header: { alignItems: 'center', gap: 6 },
  logo: { fontSize: 34, fontWeight: '800', color: '#fff' },
  logoAccent: { color: '#22D3EE' },
  welcome: { fontSize: 18, fontWeight: '700', color: '#fff', marginTop: 8 },
  welcomeSub: { fontSize: 14, color: '#9CA3AF' },
  card: {
    borderRadius: 24,
    padding: 20,
    gap: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  buttonWrapper: { borderRadius: 999, overflow: 'hidden', marginTop: 4 },
  buttonDisabled: { opacity: 0.6 },
  button: { paddingVertical: 15, alignItems: 'center' },
  buttonText: { color: '#0A1628', fontSize: 16, fontWeight: '800' },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingTop: 4,
  },
  backText: { color: '#9CA3AF', fontSize: 13, fontWeight: '600' },
});
