import { MaterialIcons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';
import { TextInput } from './TextInput';

export const FormInput = ({ icon, ...props }) => (
  <View style={styles.container}>
    {icon && (
      <MaterialIcons
        name={icon}
        size={20}
        color="#666"
        style={styles.icon}
      />
    )}
    <TextInput {...props} />
  </View>
);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    position: 'absolute',
    left: 10,
    zIndex: 1,
  },
});
