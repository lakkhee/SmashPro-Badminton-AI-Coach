import { MaterialIcons } from '@expo/vector-icons';
import { StyleSheet, TouchableOpacity } from 'react-native';

export const IconButton = ({ iconName, onPress, color = '#0d6efd', size = 24 }) => (
  <TouchableOpacity style={styles.button} onPress={onPress}>
    <MaterialIcons name={iconName} size={size} color={color} />
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  button: {
    padding: 8,
  },
});
