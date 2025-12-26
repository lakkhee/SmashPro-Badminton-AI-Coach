import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { StatusBar } from 'expo-status-bar';

// Screens
import AnalysisScreen from './screens/Analysis';
import EditProfileScreen from './screens/EditProfile';
import HomeScreen from './screens/Home';
import ProfileScreen from './screens/Profile';
import RecordScreen from './screens/Record';
import SessionHistoryScreen from './screens/SessionHistory';
import SettingsScreen from './screens/Settings';
import SignInScreen from './screens/SignIn';
import SignUpScreen from './screens/SignUp';
import WelcomeScreen from './screens/Welcome';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => {
          let iconName;

          if (route.name === 'Home') {
            iconName = 'home-outline';
          } else if (route.name === 'Record') {
            iconName = 'videocam-outline';
          } else if (route.name === 'SessionHistory') {
            iconName = 'time-outline';
          } else if (route.name === 'Profile') {
            iconName = 'person-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#4f46e5',
        tabBarInactiveTintColor: 'gray',
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Record" component={RecordScreen} />
      <Tab.Screen name="SessionHistory" component={SessionHistoryScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

export default function App() {
  return (
    <>
      <StatusBar style="auto" />
      <NavigationContainer>
        <Stack.Navigator initialRouteName="Welcome">
          <Stack.Screen 
            name="Welcome" 
            component={WelcomeScreen} 
            options={{ headerShown: false }} 
          />
          <Stack.Screen name="SignIn" component={SignInScreen} />
          <Stack.Screen name="SignUp" component={SignUpScreen} />
          <Stack.Screen 
            name="Main" 
            component={MainTabs} 
            options={{ headerShown: false }} 
          />
          <Stack.Screen 
            name="Analysis" 
            component={AnalysisScreen} 
            options={{ headerShown: false }} 
          />
          <Stack.Screen
            name="SessionHistory"
            component={SessionHistoryScreen}
          />
          <Stack.Screen
            name="Settings"
            component={SettingsScreen}
          />
          <Stack.Screen name="EditProfile"
           component={EditProfileScreen} />

        </Stack.Navigator>
      </NavigationContainer>
    </>
  );
}
