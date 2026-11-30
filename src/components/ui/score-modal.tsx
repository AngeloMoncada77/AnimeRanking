import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

type Props = {
  visible: boolean;
  titulo: string;
  puntajeInicial?: number;
  guardando: boolean;
  onSubmit: (puntaje: number, comentario: string) => void;
  onClose: () => void;
};

const PUNTAJES = [10, 9, 8, 7, 6, 5, 4, 3, 2, 1];

// Modal para puntuar un anime del 1 al 10 con un comentario opcional.
export function ScoreModal({ visible, titulo, puntajeInicial, guardando, onSubmit, onClose }: Props) {
  const [puntaje, setPuntaje] = useState<number>(puntajeInicial ?? 8);
  const [comentario, setComentario] = useState('');

  // Nota: el componente se monta y desmonta junto al anime elegido
  // (los padres lo renderizan condicionalmente), así que estos estados
  // siempre arrancan limpios sin necesidad de un effect.

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.header}>
            <Ionicons name="star" size={18} color="#FBBF24" />
            <Text style={styles.title} numberOfLines={2}>
              Puntuar
            </Text>
            <Pressable hitSlop={8} onPress={onClose} disabled={guardando}>
              <Ionicons name="close" size={22} color="#9CA3AF" />
            </Pressable>
          </View>

          <Text style={styles.anime} numberOfLines={2}>
            {titulo}
          </Text>

          {/* Rejilla de puntajes 10 → 1 */}
          <View style={styles.grid}>
            {PUNTAJES.map((n) => {
              const activo = puntaje === n;
              return (
                <Pressable
                  key={n}
                  style={[styles.scoreBtn, activo && styles.scoreBtnActive]}
                  onPress={() => setPuntaje(n)}
                  disabled={guardando}>
                  <Text style={[styles.scoreText, activo && styles.scoreTextActive]}>{n}</Text>
                </Pressable>
              );
            })}
          </View>

          <TextInput
            style={styles.input}
            value={comentario}
            onChangeText={setComentario}
            placeholder="Comentario (opcional)"
            placeholderTextColor="#6B7280"
            multiline
            maxLength={300}
            editable={!guardando}
          />

          <View style={styles.actions}>
            <Pressable style={styles.cancelBtn} onPress={onClose} disabled={guardando}>
              <Text style={styles.cancelText}>Cancelar</Text>
            </Pressable>
            <Pressable
              style={[styles.saveBtn, guardando && styles.saveBtnDisabled]}
              onPress={() => onSubmit(puntaje, comentario.trim())}
              disabled={guardando}>
              {guardando ? (
                <ActivityIndicator size="small" color="#0A1628" />
              ) : (
                <Text style={styles.saveText}>Guardar</Text>
              )}
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    backgroundColor: '#0F172A',
    borderRadius: 20,
    padding: 20,
    gap: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    flex: 1,
    color: '#fff',
    fontSize: 16,
    fontWeight: '800',
  },
  anime: {
    color: '#9CA3AF',
    fontSize: 13,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  scoreBtn: {
    width: 44,
    height: 40,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreBtnActive: {
    backgroundColor: '#22D3EE',
    borderColor: '#22D3EE',
  },
  scoreText: {
    color: '#E5E7EB',
    fontSize: 15,
    fontWeight: '700',
  },
  scoreTextActive: {
    color: '#0A1628',
    fontWeight: '900',
  },
  input: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: '#fff',
    fontSize: 14,
    minHeight: 70,
    textAlignVertical: 'top',
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
  },
  cancelText: {
    color: '#9CA3AF',
    fontWeight: '700',
    fontSize: 14,
  },
  saveBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 999,
    backgroundColor: '#22D3EE',
    alignItems: 'center',
  },
  saveBtnDisabled: {
    opacity: 0.6,
  },
  saveText: {
    color: '#0A1628',
    fontWeight: '800',
    fontSize: 14,
  },
});
