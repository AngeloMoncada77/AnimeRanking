import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet } from 'react-native';

type Props = {
  isActive: boolean;
  onToggle: () => void;
  size?: number;
  disabled?: boolean;
};

// Corazón de favorito: se rellena en rojo cuando el anime está en favoritos.
export function FavoriteButton({ isActive, onToggle, size = 20, disabled }: Props) {
  return (
    <Pressable
      hitSlop={8}
      style={styles.btn}
      onPress={onToggle}
      disabled={disabled}
      accessibilityLabel={isActive ? 'Quitar de favoritos' : 'Agregar a favoritos'}>
      <Ionicons
        name={isActive ? 'heart' : 'heart-outline'}
        size={size}
        color={isActive ? '#F43F5E' : '#9CA3AF'}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    padding: 6,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
