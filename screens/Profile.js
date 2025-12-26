// screens/Profile.js
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { getProfile } from '../src/api';

export default function ProfileScreen() {
  const navigation = useNavigation();
  const [loading, setLoading] = useState(true);
  const [profileImage, setProfileImage] = useState('https://placehold.co/150x150?text=User');
  const [name, setName] = useState('Your Name');
  const [email, setEmail] = useState('your@email.com');
  const [location, setLocation] = useState('Not set');
  const [playingStyle, setPlayingStyle] = useState('Singles');
  const [preferredTime, setPreferredTime] = useState('Evenings');
  const [experienceLevel, setExperienceLevel] = useState('Intermediate');
  const [favoriteShot, setFavoriteShot] = useState('Smash');
  const [aboutMe, setAboutMe] = useState('Passionate badminton player who loves the thrill of the game!');

  const loadProfile = async () => {
    try {
      setLoading(true);
      const userData = await getProfile();
      
      setName(userData.name || 'Your Name');
      setEmail(userData.email || 'your@email.com');
      setLocation(userData.location || 'Not set');
      setPlayingStyle(userData.playingStyle || 'Singles');
      setPreferredTime(userData.preferredTime || 'Evenings');
      setExperienceLevel(userData.experienceLevel || 'Intermediate');
      setFavoriteShot(userData.favoriteShot || 'Smash');
      setAboutMe(userData.aboutMe || 'Passionate badminton player who loves the thrill of the game!');
      
      if (userData.profileImage) {
        setProfileImage(userData.profileImage);
      }
    } catch (error) {
      console.error('Error loading profile:', error);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadProfile();
    }, [])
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
        {/* Playful Wave Header */}
        <LinearGradient
          colors={['#2563eb', '#3b82f6', '#60a5fa']}
          style={styles.headerGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          {/* Decorative Circles */}
          <View style={styles.decorativeCircle1} />
          <View style={styles.decorativeCircle2} />
          <View style={styles.decorativeCircle3} />
          
          <View style={styles.headerContent}>
            {/* Top Navigation */}
            <View style={styles.topNav}>
              <View style={styles.headerButtons}>
                <TouchableOpacity 
                  style={styles.iconButton}
                  onPress={() => navigation.navigate('Settings')}
                >
                  <MaterialCommunityIcons name="cog" size={22} color="#2563eb" />
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.iconButton}
                  onPress={() => navigation.navigate('EditProfile')}
                >
                  <MaterialCommunityIcons name="pencil" size={22} color="#2563eb" />
                </TouchableOpacity>
              </View>
            </View>

            {/* Profile Section with Bounce Effect */}
            <View style={styles.profileSection}>
              <View style={styles.profileImageContainer}>
                <View style={styles.imageWrapper}>
                  <Image source={{ uri: profileImage }} style={styles.profileImage} />
                  <View style={styles.shuttlecockBadge}>
                    <MaterialCommunityIcons name="badminton" size={20} color="#fff" />
                  </View>
                </View>
                <View style={styles.onlineIndicator} />
              </View>
              <Text style={styles.name}>{name}</Text>
              <Text style={styles.email}>{email}</Text>
              <View style={styles.funBadge}>
                <MaterialCommunityIcons name="star" size={16} color="#fbbf24" />
                <Text style={styles.funBadgeText}>Smash Champion!</Text>
                <MaterialCommunityIcons name="star" size={16} color="#fbbf24" />
              </View>
            </View>
          </View>
          
          {/* Wave Bottom */}
          <View style={styles.waveContainer}>
            <View style={styles.wave} />
          </View>
        </LinearGradient>

        {/* Main Content */}
        <View style={styles.mainContent}>
          {/* About Me - Cheerful */}
          <View style={styles.aboutCard}>
            <View style={styles.sectionHeader}>
              <MaterialCommunityIcons name="heart" size={24} color="#ef4444" />
              <Text style={styles.sectionTitle}>About Me</Text>
            </View>
            <Text style={styles.aboutText}>{aboutMe}</Text>
          </View>

          {/* Personal Info - Clean & Happy */}
          <View style={styles.infoCard}>
            <View style={styles.sectionHeader}>
              <MaterialCommunityIcons name="account-circle" size={24} color="#2563eb" />
              <Text style={styles.sectionTitle}>Personal Info</Text>
            </View>
            
            <View style={styles.infoItem}>
              <View style={styles.infoIconCircle}>
                <MaterialCommunityIcons name="account" size={22} color="#2563eb" />
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Full Name</Text>
                <Text style={styles.infoValue}>{name}</Text>
              </View>
            </View>

            <View style={styles.infoItem}>
              <View style={styles.infoIconCircle}>
                <MaterialCommunityIcons name="email" size={22} color="#2563eb" />
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Email</Text>
                <Text style={styles.infoValue}>{email}</Text>
              </View>
            </View>

            <View style={[styles.infoItem, { borderBottomWidth: 0 }]}>
              <View style={styles.infoIconCircle}>
                <MaterialCommunityIcons name="map-marker" size={22} color="#2563eb" />
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Location</Text>
                <Text style={styles.infoValue}>{location}</Text>
              </View>
            </View>
          </View>

          {/* Playing Style - Fun Grid */}
          <View style={styles.preferencesCard}>
            <View style={styles.sectionHeader}>
              <MaterialCommunityIcons name="badminton" size={24} color="#2563eb" />
              <Text style={styles.sectionTitle}>Playing Style</Text>
            </View>
            
            <View style={styles.preferencesGrid}>
              <View style={styles.preferenceBox}>
                <View style={styles.preferenceIconBg}>
                  <MaterialCommunityIcons name="racket" size={32} color="#2563eb" />
                </View>
                <Text style={styles.preferenceTitle}>{playingStyle}</Text>
                <Text style={styles.preferenceSubtitle}>Playing Style</Text>
              </View>

              <View style={styles.preferenceBox}>
                <View style={styles.preferenceIconBg}>
                  <MaterialCommunityIcons name="weather-sunset" size={32} color="#2563eb" />
                </View>
                <Text style={styles.preferenceTitle}>{preferredTime}</Text>
                <Text style={styles.preferenceSubtitle}>Preferred Time</Text>
              </View>

              <View style={styles.preferenceBox}>
                <View style={styles.preferenceIconBg}>
                  <MaterialCommunityIcons name="chart-line" size={32} color="#2563eb" />
                </View>
                <Text style={styles.preferenceTitle}>{experienceLevel}</Text>
                <Text style={styles.preferenceSubtitle}>Skill Level</Text>
              </View>

              <View style={styles.preferenceBox}>
                <View style={styles.preferenceIconBg}>
                  <MaterialCommunityIcons name="lightning-bolt" size={32} color="#2563eb" />
                </View>
                <Text style={styles.preferenceTitle}>{favoriteShot}</Text>
                <Text style={styles.preferenceSubtitle}>Favorite Shot</Text>
              </View>
            </View>
          </View>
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
    top: -50,
    right: -30,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  decorativeCircle2: {
    position: 'absolute',
    top: 100,
    left: -40,
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  decorativeCircle3: {
    position: 'absolute',
    bottom: 50,
    right: 40,
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
  },
  headerContent: {
    paddingHorizontal: 20,
    paddingTop: 30,
    paddingBottom: 40,
  },
  topNav: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginBottom: 20,
  },
  headerButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  iconButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  profileSection: {
    alignItems: 'center',
  },
  profileImageContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  imageWrapper: {
    position: 'relative',
  },
  profileImage: {
    width: 130,
    height: 130,
    borderRadius: 65,
    borderWidth: 6,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 10,
  },
  shuttlecockBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#ef4444',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#fff',
    shadowColor: '#ef4444',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  onlineIndicator: {
    position: 'absolute',
    bottom: 5,
    right: 5,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#10b981',
    borderWidth: 4,
    borderColor: '#fff',
  },
  name: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
    textAlign: 'center',
  },
  email: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.95)',
    marginBottom: 16,
    textAlign: 'center',
  },
  funBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 25,
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  funBadgeText: {
    fontSize: 15,
    color: '#2563eb',
    fontWeight: 'bold',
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
  mainContent: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 100,
  },
  aboutCard: {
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
    marginBottom: 16,
    gap: 10,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1e293b',
  },
  aboutText: {
    fontSize: 16,
    color: '#475569',
    lineHeight: 26,
  },
  infoCard: {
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
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0f2fe',
  },
  infoIconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#eff6ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 13,
    color: '#64748b',
    marginBottom: 4,
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 17,
    color: '#1e293b',
    fontWeight: '600',
  },
  preferencesCard: {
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
  preferencesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  preferenceBox: {
    width: '48%',
    backgroundColor: '#eff6ff',
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
  },
  preferenceIconBg: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#2563eb',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  preferenceTitle: {
    fontSize: 16,
    color: '#1e40af',
    fontWeight: 'bold',
    marginBottom: 4,
    textAlign: 'center',
  },
  preferenceSubtitle: {
    fontSize: 12,
    color: '#60a5fa',
    textAlign: 'center',
  },
});