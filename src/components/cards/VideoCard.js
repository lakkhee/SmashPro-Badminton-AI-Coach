import { MaterialIcons } from '@expo/vector-icons';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export const VideoCard = ({ videoUri, duration, onPress }) => (
  <TouchableOpacity style={styles.container} onPress={onPress}>
    <Image
      source={{ uri: videoUri || 'https://placehold.co/600x400?text=Video' }}
      style={styles.video}
    />
    <View style={styles.overlay}>
      <MaterialIcons name="play-circle-filled" size={48} color="white" />
      {duration && <Text style={styles.duration}>{duration}</Text>}
    </View>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: {
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 15,
  },
  video: {
    width: '100%',
    height: 200,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  duration: {
    color: 'white',
    marginTop: 5,
    fontWeight: 'bold',
  },
});
