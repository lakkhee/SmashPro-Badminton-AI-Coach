import { MaterialIcons } from '@expo/vector-icons';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export const SessionCard = ({ date, score, onPress, thumbnail }) => (
  <TouchableOpacity style={styles.container} onPress={onPress}>
    <Image
      source={thumbnail ? { uri: thumbnail } : require('../assets/default-thumbnail.jpg')}
      style={styles.thumbnail}
    />
    <View style={styles.details}>
      <Text style={styles.date}>{date}</Text>
      <View style={styles.scoreContainer}>
        <MaterialIcons name="star" size={16} color="#FFD700" />
        <Text style={styles.score}>{score}/100</Text>
      </View>
    </View>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: 15,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    marginBottom: 10,
    alignItems: 'center',
  },
  thumbnail: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: 15,
  },
  details: {
    flex: 1,
  },
  date: {
    fontWeight: '600',
    marginBottom: 5,
  },
  scoreContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  score: {
    marginLeft: 5,
    color: '#666',
  },
});
