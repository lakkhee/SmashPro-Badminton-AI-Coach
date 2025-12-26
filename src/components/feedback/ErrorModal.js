import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export const ErrorModal = ({ visible, message, onDismiss }) => (
  <Modal visible={visible} transparent>
    <View style={styles.overlay}>
      <View style={styles.container}>
        <Text style={styles.title}>Error</Text>
        <Text style={styles.message}>{message}</Text>
        <TouchableOpacity style={styles.button} onPress={onDismiss}>
          <Text style={styles.buttonText}>OK</Text>
        </TouchableOpacity>
      </View>
    </View>
  </Modal>
);

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 10,
    width: '80%',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'red',
    marginBottom: 10,
  },
  message: {
    marginBottom: 20,
  },
  button: {
    alignSelf: 'flex-end',
    padding: 8,
  },
  buttonText: {
    color: '#0d6efd',
    fontWeight: 'bold',
  },
});
