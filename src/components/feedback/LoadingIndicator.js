import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

export const LoadingIndicator = ({ size = 'large', color = '#0d6efd', message }) => (
  <View style={styles.container}>
    <ActivityIndicator size={size} color={color} />
    {message && <Text style={styles.text}>{message}</Text>}
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    marginTop: 10,
    color: '#666',
  },
});
