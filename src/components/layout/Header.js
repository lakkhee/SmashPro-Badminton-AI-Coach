import { MaterialIcons } from '@expo/vector-icons';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export const Header = ({ title, showBack = false, navigation, rightComponent }) => (
  <View style={styles.container}>
    {showBack && (
      <TouchableOpacity onPress={() => navigation.goBack()}>
        <MaterialIcons name="arrow-back" size={24} color="#0d6efd" />
      </TouchableOpacity>
    )}
    <Text style={styles.title}>{title}</Text>
    {rightComponent || <View style={{ width: 24 }} />}
  </View>
);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  title: {
    flex: 1,
    textAlign: 'center',
    fontSize: 18,
    fontWeight: 'bold',
    marginHorizontal: 10,
  },
});
