import { MaterialIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useCallback, useContext, useState } from 'react';
import {
  Alert,
  Appearance,
  ScrollView,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { AuthContext } from '../context/AuthContext';

export default function SettingsScreen() {
  const navigation = useNavigation();
  const { logout } = useContext(AuthContext);
  
  // Settings state
  const [darkMode, setDarkMode] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [emailNotifications, setEmailNotifications] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [vibrationEnabled, setVibrationEnabled] = useState(true);
  const [autoBackup, setAutoBackup] = useState(false);
  const [locationServices, setLocationServices] = useState(true);
  const [dataUsage, setDataUsage] = useState('wifi'); // 'wifi', 'cellular', 'both'
  const [language, setLanguage] = useState('English');

  // Load settings from AsyncStorage
  const loadSettings = async () => {
    try {
      const settings = await AsyncStorage.getItem('appSettings');
      if (settings) {
        const parsedSettings = JSON.parse(settings);
        setDarkMode(parsedSettings.darkMode || false);
        setNotificationsEnabled(parsedSettings.notificationsEnabled ?? true);
        setEmailNotifications(parsedSettings.emailNotifications || false);
        setSoundEnabled(parsedSettings.soundEnabled ?? true);
        setVibrationEnabled(parsedSettings.vibrationEnabled ?? true);
        setAutoBackup(parsedSettings.autoBackup || false);
        setLocationServices(parsedSettings.locationServices ?? true);
        setDataUsage(parsedSettings.dataUsage || 'wifi');
        setLanguage(parsedSettings.language || 'English');
      }
    } catch (error) {
      console.log('Error loading settings:', error);
    }
  };

  // Save settings to AsyncStorage
  const saveSettings = async (newSettings) => {
    try {
      const currentSettings = {
        darkMode,
        notificationsEnabled,
        emailNotifications,
        soundEnabled,
        vibrationEnabled,
        autoBackup,
        locationServices,
        dataUsage,
        language,
        ...newSettings
      };
      await AsyncStorage.setItem('appSettings', JSON.stringify(currentSettings));
    } catch (error) {
      console.log('Error saving settings:', error);
    }
  };

  // Handle dark mode toggle
  const handleDarkModeToggle = async (value) => {
    setDarkMode(value);
    await saveSettings({ darkMode: value });
    
    // Apply dark mode to system (if supported)
    try {
      if (value) {
        Appearance.setColorScheme('dark');
      } else {
        Appearance.setColorScheme('light');
      }
    } catch (error) {
      console.log('System appearance change not supported');
    }
    
    Alert.alert(
      'Theme Changed', 
      `${value ? 'Dark' : 'Light'} mode has been applied. Some changes may require app restart.`,
      [{ text: 'OK' }]
    );
  };

  // Handle notification toggle
  const handleNotificationToggle = async (value) => {
    setNotificationsEnabled(value);
    await saveSettings({ notificationsEnabled: value });
    
    if (!value) {
      // If turning off notifications, also turn off email notifications
      setEmailNotifications(false);
      await saveSettings({ notificationsEnabled: value, emailNotifications: false });
    }
    
    Alert.alert(
      'Notifications Updated',
      `Push notifications have been ${value ? 'enabled' : 'disabled'}.`,
      [{ text: 'OK' }]
    );
  };

  // Handle email notification toggle
  const handleEmailNotificationToggle = async (value) => {
    if (value && !notificationsEnabled) {
      Alert.alert(
        'Enable Push Notifications',
        'Please enable push notifications first to receive email notifications.',
        [{ text: 'OK' }]
      );
      return;
    }
    
    setEmailNotifications(value);
    await saveSettings({ emailNotifications: value });
  };

  // Handle sound toggle
  const handleSoundToggle = async (value) => {
    setSoundEnabled(value);
    await saveSettings({ soundEnabled: value });
    
    console.log(`Sound ${value ? 'enabled' : 'disabled'}`);
  };

  // Handle vibration toggle
  const handleVibrationToggle = async (value) => {
    setVibrationEnabled(value);
    await saveSettings({ vibrationEnabled: value });
  };

  // Handle auto backup toggle
  const handleAutoBackupToggle = async (value) => {
    setAutoBackup(value);
    await saveSettings({ autoBackup: value });
    
    if (value) {
      Alert.alert(
        'Auto Backup Enabled',
        'Your data will be automatically backed up daily when connected to WiFi.',
        [{ text: 'OK' }]
      );
    }
  };

  // Handle location services toggle
  const handleLocationToggle = async (value) => {
    setLocationServices(value);
    await saveSettings({ locationServices: value });
    
    if (!value) {
      Alert.alert(
        'Location Services Disabled',
        'Some features like finding nearby courts may not work properly.',
        [{ text: 'OK' }]
      );
    }
  };

  // Handle data usage change
  const handleDataUsageChange = () => {
    Alert.alert(
      'Change Data Usage',
      'Select when the app should use mobile data:',
      [
        { text: 'WiFi Only', onPress: () => updateDataUsage('wifi') },
        { text: 'Cellular Only', onPress: () => updateDataUsage('cellular') },
        { text: 'Both', onPress: () => updateDataUsage('both') },
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  const updateDataUsage = async (value) => {
    setDataUsage(value);
    await saveSettings({ dataUsage: value });
  };

  // Handle language change
  const handleLanguageChange = () => {
    Alert.alert(
      'Select Language',
      'Choose your preferred language:',
      [
        { text: 'English', onPress: () => updateLanguage('English') },
        { text: 'Spanish', onPress: () => updateLanguage('Spanish') },
        { text: 'French', onPress: () => updateLanguage('French') },
        { text: 'Chinese', onPress: () => updateLanguage('Chinese') },
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  const updateLanguage = async (value) => {
    setLanguage(value);
    await saveSettings({ language: value });
    
    Alert.alert(
      'Language Changed',
      `Language has been set to ${value}. Please restart the app to apply changes.`,
      [{ text: 'OK' }]
    );
  };

  // Reset all settings
  const handleResetSettings = () => {
    Alert.alert(
      'Reset Settings',
      'Are you sure you want to reset all settings to default? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Reset', 
          style: 'destructive',
          onPress: async () => {
            try {
              await AsyncStorage.removeItem('appSettings');
              // Reset all state to defaults
              setDarkMode(false);
              setNotificationsEnabled(true);
              setEmailNotifications(false);
              setSoundEnabled(true);
              setVibrationEnabled(true);
              setAutoBackup(false);
              setLocationServices(true);
              setDataUsage('wifi');
              setLanguage('English');
              
              Alert.alert('Settings Reset', 'All settings have been reset to default values.');
            } catch (error) {
              Alert.alert('Error', 'Failed to reset settings. Please try again.');
            }
          }
        }
      ]
    );
  };

  // Handle logout with confirmation
  const handleLogout = () => {
    Alert.alert(
      'Log Out',
      'Are you sure you want to log out of your account?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Log Out', 
          style: 'destructive',
          onPress: logout
        }
      ]
    );
  };

  // Load settings on screen focus
  useFocusEffect(
    useCallback(() => {
      loadSettings();
    }, [])
  );

  const isDark = darkMode;

  return (
    <View style={[styles.container, isDark && styles.containerDark]}>
      <StatusBar 
        barStyle={isDark ? 'light-content' : 'dark-content'} 
        backgroundColor={isDark ? '#1f2937' : '#0d6efd'} 
      />
      
      {/* Header */}
      <LinearGradient
        colors={isDark ? ['#1f2937', '#374151'] : ['#0d6efd', '#3b82f6']}
        style={styles.headerGradient}
      >
        <View style={styles.headerContent}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <MaterialIcons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Settings</Text>
          <View style={styles.placeholder} />
        </View>
      </LinearGradient>

      <ScrollView style={[styles.scrollView, isDark && styles.scrollViewDark]} showsVerticalScrollIndicator={false}>
        {/* Appearance Section */}
        <View style={[styles.section, isDark && styles.sectionDark]}>
          <Text style={[styles.sectionTitle, isDark && styles.sectionTitleDark]}>Appearance</Text>
          
          <View style={[styles.settingItem, isDark && styles.settingItemDark]}>
            <MaterialIcons name="brightness-4" size={24} color="#0d6efd" />
            <View style={styles.settingTextContainer}>
              <Text style={[styles.settingTitle, isDark && styles.settingTitleDark]}>Dark Mode</Text>
              <Text style={[styles.settingSubtitle, isDark && styles.settingSubtitleDark]}>
                Reduce eye strain
              </Text>
            </View>
            <Switch
              value={darkMode}
              onValueChange={handleDarkModeToggle}
              trackColor={{ false: "#767577", true: "#0d6efd" }}
            />
          </View>

          <TouchableOpacity 
            style={[styles.settingItem, isDark && styles.settingItemDark]}
            onPress={handleLanguageChange}
          >
            <MaterialIcons name="language" size={24} color="#0d6efd" />
            <View style={styles.settingTextContainer}>
              <Text style={[styles.settingTitle, isDark && styles.settingTitleDark]}>Language</Text>
              <Text style={[styles.settingValue, isDark && styles.settingValueDark]}>{language}</Text>
            </View>
            <MaterialIcons name="chevron-right" size={20} color={isDark ? '#9ca3af' : '#6b7280'} />
          </TouchableOpacity>
        </View>

        {/* Notifications Section */}
        <View style={[styles.section, isDark && styles.sectionDark]}>
          <Text style={[styles.sectionTitle, isDark && styles.sectionTitleDark]}>Notifications</Text>
          
          <View style={[styles.settingItem, isDark && styles.settingItemDark]}>
            <MaterialIcons name="notifications" size={24} color="#0d6efd" />
            <View style={styles.settingTextContainer}>
              <Text style={[styles.settingTitle, isDark && styles.settingTitleDark]}>Push Notifications</Text>
              <Text style={[styles.settingSubtitle, isDark && styles.settingSubtitleDark]}>
                Get session reminders
              </Text>
            </View>
            <Switch
              value={notificationsEnabled}
              onValueChange={handleNotificationToggle}
              trackColor={{ false: "#767577", true: "#0d6efd" }}
            />
          </View>

          <View style={[styles.settingItem, isDark && styles.settingItemDark]}>
            <MaterialIcons name="email" size={24} color="#0d6efd" />
            <View style={styles.settingTextContainer}>
              <Text style={[styles.settingTitle, isDark && styles.settingTitleDark]}>Email Notifications</Text>
              <Text style={[styles.settingSubtitle, isDark && styles.settingSubtitleDark]}>
                Receive updates via email
              </Text>
            </View>
            <Switch
              value={emailNotifications}
              onValueChange={handleEmailNotificationToggle}
              trackColor={{ false: "#767577", true: "#0d6efd" }}
              disabled={!notificationsEnabled}
            />
          </View>

          <View style={[styles.settingItem, isDark && styles.settingItemDark]}>
            <MaterialIcons name="volume-up" size={24} color="#0d6efd" />
            <View style={styles.settingTextContainer}>
              <Text style={[styles.settingTitle, isDark && styles.settingTitleDark]}>Sound</Text>
              <Text style={[styles.settingSubtitle, isDark && styles.settingSubtitleDark]}>
                Enable app sounds
              </Text>
            </View>
            <Switch
              value={soundEnabled}
              onValueChange={handleSoundToggle}
              trackColor={{ false: "#767577", true: "#0d6efd" }}
            />
          </View>

          <View style={[styles.settingItem, isDark && styles.settingItemDark]}>
            <MaterialIcons name="vibration" size={24} color="#0d6efd" />
            <View style={styles.settingTextContainer}>
              <Text style={[styles.settingTitle, isDark && styles.settingTitleDark]}>Vibration</Text>
              <Text style={[styles.settingSubtitle, isDark && styles.settingSubtitleDark]}>
                Enable haptic feedback
              </Text>
            </View>
            <Switch
              value={vibrationEnabled}
              onValueChange={handleVibrationToggle}
              trackColor={{ false: "#767577", true: "#0d6efd" }}
            />
          </View>
        </View>

        {/* Data & Privacy Section */}
        <View style={[styles.section, isDark && styles.sectionDark]}>
          <Text style={[styles.sectionTitle, isDark && styles.sectionTitleDark]}>Data & Privacy</Text>
          
          <View style={[styles.settingItem, isDark && styles.settingItemDark]}>
            <MaterialIcons name="cloud-upload" size={24} color="#0d6efd" />
            <View style={styles.settingTextContainer}>
              <Text style={[styles.settingTitle, isDark && styles.settingTitleDark]}>Auto Backup</Text>
              <Text style={[styles.settingSubtitle, isDark && styles.settingSubtitleDark]}>
                Automatically backup your data
              </Text>
            </View>
            <Switch
              value={autoBackup}
              onValueChange={handleAutoBackupToggle}
              trackColor={{ false: "#767577", true: "#0d6efd" }}
            />
          </View>

          <View style={[styles.settingItem, isDark && styles.settingItemDark]}>
            <MaterialIcons name="location-on" size={24} color="#0d6efd" />
            <View style={styles.settingTextContainer}>
              <Text style={[styles.settingTitle, isDark && styles.settingTitleDark]}>Location Services</Text>
              <Text style={[styles.settingSubtitle, isDark && styles.settingSubtitleDark]}>
                Find nearby badminton courts
              </Text>
            </View>
            <Switch
              value={locationServices}
              onValueChange={handleLocationToggle}
              trackColor={{ false: "#767577", true: "#0d6efd" }}
            />
          </View>

          <TouchableOpacity 
            style={[styles.settingItem, isDark && styles.settingItemDark]}
            onPress={handleDataUsageChange}
          >
            <MaterialIcons name="wifi" size={24} color="#0d6efd" />
            <View style={styles.settingTextContainer}>
              <Text style={[styles.settingTitle, isDark && styles.settingTitleDark]}>Data Usage</Text>
              <Text style={[styles.settingValue, isDark && styles.settingValueDark]}>
                {dataUsage === 'wifi' ? 'WiFi Only' : dataUsage === 'cellular' ? 'Cellular Only' : 'Both'}
              </Text>
            </View>
            <MaterialIcons name="chevron-right" size={20} color={isDark ? '#9ca3af' : '#6b7280'} />
          </TouchableOpacity>
        </View>

        {/* App Info Section */}
        <View style={[styles.section, isDark && styles.sectionDark]}>
          <Text style={[styles.sectionTitle, isDark && styles.sectionTitleDark]}>About</Text>
          
          <View style={[styles.settingItem, isDark && styles.settingItemDark]}>
            <MaterialIcons name="info" size={24} color="#0d6efd" />
            <View style={styles.settingTextContainer}>
              <Text style={[styles.settingTitle, isDark && styles.settingTitleDark]}>App Version</Text>
              <Text style={[styles.settingSubtitle, isDark && styles.settingSubtitleDark]}>1.0.0</Text>
            </View>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity style={styles.resetButton} onPress={handleResetSettings}>
            <MaterialIcons name="restore" size={20} color="#ff9800" />
            <Text style={styles.resetText}>Reset All Settings</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <MaterialIcons name="logout" size={24} color="#ff4444" />
            <Text style={styles.logoutText}>Log Out</Text>
          </TouchableOpacity>
        </View>

        {/* Bottom spacing for navigation */}
        <View style={styles.bottomSpacing} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  containerDark: {
    backgroundColor: '#111827',
  },
  headerGradient: {
    paddingTop: 50,
    paddingBottom: 20,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  placeholder: {
    width: 40,
  },
  scrollView: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  scrollViewDark: {
    backgroundColor: '#111827',
  },
  section: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginTop: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  sectionDark: {
    backgroundColor: '#1f2937',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0d6efd',
    paddingHorizontal: 20,
    paddingVertical: 16,
    paddingBottom: 8,
  },
  sectionTitleDark: {
    color: '#60a5fa',
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  settingItemDark: {
    borderBottomColor: '#374151',
  },
  settingTextContainer: {
    flex: 1,
    marginLeft: 15,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  settingTitleDark: {
    color: '#e5e7eb',
  },
  settingSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 3,
  },
  settingSubtitleDark: {
    color: '#9ca3af',
  },
  settingValue: {
    fontSize: 14,
    color: '#0d6efd',
    marginTop: 3,
    fontWeight: '500',
  },
  settingValueDark: {
    color: '#60a5fa',
  },
  actionButtons: {
    marginTop: 20,
    marginHorizontal: 20,
    gap: 12,
  },
  resetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 15,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#ff9800',
    backgroundColor: '#fff',
  },
  resetText: {
    color: '#ff9800',
    fontWeight: 'bold',
    marginLeft: 10,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 15,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#ff4444',
    backgroundColor: '#fff',
  },
  logoutText: {
    color: '#ff4444',
    fontWeight: 'bold',
    marginLeft: 10,
  },
  bottomSpacing: {
    height: 100,
  },
});