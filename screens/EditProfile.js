// screens/EditProfile.js
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { getProfile, updateProfile } from '../src/api';

export default function EditProfileScreen({ navigation }) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [location, setLocation] = useState('');
  const [playingStyle, setPlayingStyle] = useState('Singles');
  const [preferredTime, setPreferredTime] = useState('Evenings');
  const [experienceLevel, setExperienceLevel] = useState('Intermediate');
  const [favoriteShot, setFavoriteShot] = useState('Smash');
  const [aboutMe, setAboutMe] = useState('');
  const [profileImage, setProfileImage] = useState('https://placehold.co/150x150?text=User');

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      setLoading(true);
      const userData = await getProfile();
      
      setName(userData.name || '');
      setEmail(userData.email || '');
      setLocation(userData.location || '');
      setPlayingStyle(userData.playingStyle || 'Singles');
      setPreferredTime(userData.preferredTime || 'Evenings');
      setExperienceLevel(userData.experienceLevel || 'Intermediate');
      setFavoriteShot(userData.favoriteShot || 'Smash');
      setAboutMe(userData.aboutMe || '');
      
      if (userData.profileImage) {
        setProfileImage(userData.profileImage);
      }
    } catch (error) {
      console.error('Error loading user data:', error);
      Alert.alert('Error', 'Failed to load profile data');
    } finally {
      setLoading(false);
    }
  };

  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission Denied', 'We need access to your gallery to change your profile picture.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaType.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled) {
      setProfileImage(result.assets[0].uri);
    }
  };

  const saveProfileHandler = async () => {
    if (!name.trim()) {
      Alert.alert('Validation Error', 'Please enter your name');
      return;
    }

    try {
      setSaving(true);
      
      const profileData = {
        name: name.trim(),
        location: location.trim(),
        playingStyle,
        preferredTime,
        experienceLevel,
        favoriteShot,
        aboutMe: aboutMe.trim(),
        profileImage: profileImage
      };

      await updateProfile(profileData);
      
      Alert.alert('Success', 'Profile updated successfully!', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (error) {
      console.error('Error saving profile:', error);
      Alert.alert('Error', error.message || 'Failed to save profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const SelectionButton = ({ options, selectedValue, onSelect, style }) => (
    <View style={[styles.selectionContainer, style]}>
      {options.map((option) => (
        <TouchableOpacity
          key={option}
          style={[
            styles.selectionButton,
            selectedValue === option && styles.selectedButton
          ]}
          onPress={() => onSelect(option)}
        >
          <Text style={[
            styles.selectionText,
            selectedValue === option && styles.selectedText
          ]}>
            {option}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  if (loading) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={styles.loadingText}>Loading profile...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Playful Header */}
        <LinearGradient
          colors={['#2563eb', '#3b82f6', '#60a5fa']}
          style={styles.headerGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          {/* Decorative Elements */}
          <View style={styles.decorativeCircle1} />
          <View style={styles.decorativeCircle2} />
          
          <View style={styles.headerContent}>
            {/* Top Navigation */}
            <View style={styles.topNav}>
              <View style={styles.placeholder} />
            </View>

            {/* Profile Image Section */}
            <View style={styles.profileSection}>
              <TouchableOpacity onPress={pickImage} style={styles.profileImageContainer}>
                <View style={styles.imageWrapper}>
                  <Image source={{ uri: profileImage }} style={styles.profileImage} />
                  <View style={styles.cameraButton}>
                    <MaterialCommunityIcons name="camera-plus" size={24} color="#fff" />
                  </View>
                </View>
              </TouchableOpacity>
              <View style={styles.editBadge}>
                <MaterialCommunityIcons name="pencil" size={14} color="#2563eb" />
                <Text style={styles.editBadgeText}>Tap to change photo</Text>
              </View>
            </View>
          </View>

          {/* Wave Bottom */}
          <View style={styles.waveContainer}>
            <View style={styles.wave} />
          </View>
        </LinearGradient>

        {/* Form Content */}
        <View style={styles.formContent}>
          {/* About Me Section */}
          <View style={styles.formCard}>
            <View style={styles.sectionHeader}>
              <MaterialCommunityIcons name="heart" size={24} color="#ef4444" />
              <Text style={styles.sectionTitle}>About Me</Text>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Tell us about yourself</Text>
              <View style={styles.textAreaContainer}>
                <TextInput
                  style={styles.textArea}
                  placeholder="Share your passion for badminton, your goals, and what makes you love the game! 🏸"
                  value={aboutMe}
                  onChangeText={setAboutMe}
                  multiline
                  numberOfLines={6}
                  textAlignVertical="top"
                  placeholderTextColor="#94a3b8"
                />
              </View>
            </View>
          </View>

          {/* Personal Information */}
          <View style={styles.formCard}>
            <View style={styles.sectionHeader}>
              <MaterialCommunityIcons name="account-circle" size={24} color="#2563eb" />
              <Text style={styles.sectionTitle}>Personal Info</Text>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Full Name *</Text>
              <View style={styles.inputContainer}>
                <View style={styles.inputIconCircle}>
                  <MaterialCommunityIcons name="account" size={20} color="#2563eb" />
                </View>
                <TextInput
                  style={styles.textInput}
                  placeholder="Enter your full name"
                  value={name}
                  onChangeText={setName}
                  placeholderTextColor="#94a3b8"
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Email Address</Text>
              <View style={[styles.inputContainer, styles.disabledInput]}>
                <View style={styles.inputIconCircle}>
                  <MaterialCommunityIcons name="email" size={20} color="#94a3b8" />
                </View>
                <TextInput
                  style={[styles.textInput, styles.disabledText]}
                  value={email}
                  editable={false}
                  placeholderTextColor="#94a3b8"
                />
              </View>
              <Text style={styles.helperText}>Email cannot be changed</Text>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Location</Text>
              <View style={styles.inputContainer}>
                <View style={styles.inputIconCircle}>
                  <MaterialCommunityIcons name="map-marker" size={20} color="#2563eb" />
                </View>
                <TextInput
                  style={styles.textInput}
                  placeholder="Enter your location"
                  value={location}
                  onChangeText={setLocation}
                  placeholderTextColor="#94a3b8"
                />
              </View>
            </View>
          </View>

          {/* Playing Preferences */}
          <View style={styles.formCard}>
            <View style={styles.sectionHeader}>
              <MaterialCommunityIcons name="badminton" size={24} color="#2563eb" />
              <Text style={styles.sectionTitle}>Playing Style</Text>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Playing Style</Text>
              <SelectionButton
                options={['Singles', 'Doubles', 'Mixed Doubles', 'Both']}
                selectedValue={playingStyle}
                onSelect={setPlayingStyle}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Preferred Time</Text>
              <SelectionButton
                options={['Mornings', 'Afternoons', 'Evenings', 'Weekends']}
                selectedValue={preferredTime}
                onSelect={setPreferredTime}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Experience Level</Text>
              <SelectionButton
                options={['Beginner', 'Intermediate', 'Advanced', 'Professional']}
                selectedValue={experienceLevel}
                onSelect={setExperienceLevel}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Favorite Shot</Text>
              <SelectionButton
                options={['Smash', 'Drop Shot', 'Clear', 'Net Shot', 'Drive']}
                selectedValue={favoriteShot}
                onSelect={setFavoriteShot}
              />
            </View>
          </View>

          {/* Save Button */}
          <TouchableOpacity 
            style={[styles.saveButton, saving && styles.savingButton]} 
            onPress={saveProfileHandler}
            disabled={saving}
          >
            {saving ? (
              <>
                <ActivityIndicator size="small" color="#fff" />
                <Text style={styles.saveButtonText}>Saving...</Text>
              </>
            ) : (
              <>
                <MaterialCommunityIcons name="check-circle" size={24} color="#fff" />
                <Text style={styles.saveButtonText}>Save Changes</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0f9ff',
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#2563eb',
    fontWeight: '600',
  },
  headerGradient: {
    paddingBottom: 0,
    position: 'relative',
    overflow: 'hidden',
  },
  decorativeCircle1: {
    position: 'absolute',
    top: -30,
    right: -40,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  decorativeCircle2: {
    position: 'absolute',
    top: 80,
    left: -30,
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  headerContent: {
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 30,
  },
  topNav: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  placeholder: {
    width: 48,
  },
  profileSection: {
    alignItems: 'center',
  },
  profileImageContainer: {
    marginBottom: 12,
  },
  imageWrapper: {
    position: 'relative',
  },
  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 5,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 10,
  },
  cameraButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#ef4444',
    borderWidth: 4,
    borderColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#ef4444',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  editBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  editBadgeText: {
    fontSize: 13,
    color: '#2563eb',
    fontWeight: '600',
  },
  waveContainer: {
    position: 'relative',
    height: 40,
  },
  wave: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 40,
    backgroundColor: '#f0f9ff',
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
  },
  formContent: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 100,
  },
  formCard: {
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 24,
    marginBottom: 20,
    shadowColor: '#2563eb',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 6,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 10,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1e293b',
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#475569',
    marginBottom: 10,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#e0f2fe',
    paddingHorizontal: 16,
    height: 60,
  },
  disabledInput: {
    backgroundColor: '#f1f5f9',
    borderColor: '#e2e8f0',
  },
  inputIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#eff6ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  textInput: {
    flex: 1,
    fontSize: 16,
    color: '#1e293b',
    fontWeight: '500',
  },
  disabledText: {
    color: '#94a3b8',
  },
  helperText: {
    fontSize: 12,
    color: '#94a3b8',
    marginTop: 6,
    marginLeft: 4,
  },
  selectionContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  selectionButton: {
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 20,
    backgroundColor: '#f1f5f9',
    borderWidth: 2,
    borderColor: '#e2e8f0',
  },
  selectedButton: {
    backgroundColor: '#2563eb',
    borderColor: '#2563eb',
  },
  selectionText: {
    fontSize: 14,
    color: '#64748b',
    fontWeight: '600',
  },
  selectedText: {
    color: '#fff',
  },
  textAreaContainer: {
    backgroundColor: '#f8fafc',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#e0f2fe',
    padding: 16,
    minHeight: 140,
  },
  textArea: {
    fontSize: 16,
    color: '#1e293b',
    fontWeight: '500',
    lineHeight: 24,
  },
  saveButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#2563eb',
    paddingVertical: 18,
    borderRadius: 20,
    marginTop: 12,
    gap: 10,
    shadowColor: '#2563eb',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 12,
  },
  savingButton: {
    backgroundColor: '#60a5fa',
  },
  saveButtonText: {
    fontSize: 18,
    color: '#fff',
    fontWeight: 'bold',
  },
});