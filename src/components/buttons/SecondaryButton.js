import { StyleSheet, Text, TouchableOpacity } from 'react-native';

export const SecondaryButton = ({ title, onPress, borderColor = '#0d6efd' }) => (
  <TouchableOpacity
    style={[styles.button, { borderColor }]}
    onPress={onPress}
  >
    <Text style={[styles.text, { color: borderColor }]}>{title}</Text>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  button: {
    borderWidth: 2,
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginVertical: 10,
  },
  text: {
    fontWeight: 'bold',
    fontSize: 16,
  },
});
