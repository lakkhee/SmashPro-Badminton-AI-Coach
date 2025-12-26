import { MaterialIcons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Video } from 'expo-av';
import * as FileSystem from 'expo-file-system/legacy';
import * as ImagePicker from 'expo-image-picker';
import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { analyzeVideo } from '../src/api';

export default function RecordScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const session = route.params?.session;

  const [videoUri, setVideoUri] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const videoRef = useRef(null);
  const MAX_VIDEO_SIZE_MB = 55; // Limit to 55 MB

  // --- Validate Video Size ---
  const validateVideoSize = async (uri) => {
    try {
      const fileInfo = await FileSystem.getInfoAsync(uri);
      if (!fileInfo.exists) {
        Alert.alert('Error', 'Video file not found.');
        return false;
      }

      const sizeInMB = fileInfo.size / (1024 * 1024);
      if (sizeInMB > MAX_VIDEO_SIZE_MB) {
        Alert.alert(
          'Video Too Large',
          `Please upload a video smaller than ${MAX_VIDEO_SIZE_MB} MB.\n\n💡 Tip: Keep recordings short (5–15 seconds) for faster and more accurate analysis.`
        );
        return false;
      }
      return true;
    } catch (err) {
      console.error('Size check error:', err);
      return false;
    }
  };

  // --- Upload Video ---
  const handleUploadVideo = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'Camera roll access is required.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Videos,
      allowsEditing: false,
      quality: 0.8,
    });

    if (!result.canceled) {
      const uri = result.assets[0].uri;
      const valid = await validateVideoSize(uri);
      if (valid) setVideoUri(uri);
    }
  };

  // --- Record Video ---
  const handleRecordVideo = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'Camera access is required.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Videos,
      allowsEditing: false,
      quality: 0.8,
    });

    if (!result.canceled) {
      const uri = result.assets[0].uri;
      const valid = await validateVideoSize(uri);
      if (valid) setVideoUri(uri);
    }
  };

  // --- Start Analysis ---
  const handleStartAnalysis = async () => {
    if (!videoUri) {
      Alert.alert('No Video', 'Please record or upload a video first.');
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);

    try {
      const formData = new FormData();
      const fileName = videoUri.split('/').pop();
      const fileExt = fileName.split('.').pop() || 'mp4';

      formData.append('video', {
        uri: videoUri,
        type: `video/${fileExt}`,
        name: `session_video.${fileExt}`,
      });

      const onProgress = (progressEvent) => {
        const percent = Math.min(
          100,
          Math.round((progressEvent.loaded * 100) / progressEvent.total)
        );
        setUploadProgress(percent);
      };

      const res = await analyzeVideo(formData, onProgress);
      setIsUploading(false);

      // ✅ FIX: Pass videoUri to Analysis screen
      navigation.navigate('Analysis', {
        result: res,
        videoUri: videoUri,
      });

    } catch (err) {
      setIsUploading(false);
      console.error('Analysis error:', err);
      Alert.alert(
        'Analysis Failed',
        'Failed to analyze video. Please try again.'
      );
    }
  };

  // --- Render Upload Progress ---
  const renderUploadProgress = () => {
    if (!isUploading) return null;
    return (
      <View style={styles.progressContainer}>
        <ActivityIndicator size="large" color="#0d6efd" />
        <Text style={styles.progressText}>Uploading... {uploadProgress}%</Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        {session ? session.name : 'New Training Session'}
      </Text>
      <Text style={styles.subtitle}>
        {session ? `Date: ${session.date}` : 'Record or upload your session'}
      </Text>

      {renderUploadProgress()}

      {videoUri ? (
        <Video
          ref={videoRef}
          source={{ uri: videoUri }}
          style={styles.videoPreview}
          useNativeControls
          resizeMode="contain"
          isLooping
        />
      ) : (
        <View style={styles.placeholder}>
          <Text style={styles.placeholderText}>No video selected</Text>
          <Text style={styles.tipText}>
            💡 Tip: Keep videos short (5–10s) for quicker uploads & better
            analysis.
          </Text>
        </View>
      )}

      <View style={styles.buttonRow}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={handleRecordVideo}
        >
          <MaterialIcons name="videocam" size={24} color="#fff" />
          <Text style={styles.buttonText}>Record</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionButton}
          onPress={handleUploadVideo}
        >
          <MaterialIcons name="upload-file" size={24} color="#fff" />
          <Text style={styles.buttonText}>Upload</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={styles.analyzeButton}
        onPress={handleStartAnalysis}
      >
        <Text style={styles.analyzeText}>Start Analysis</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f4f8', padding: 20 },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0d6efd',
    marginBottom: 5,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 20,
    textAlign: 'center',
  },
  placeholder: {
    height: 220,
    borderRadius: 10,
    backgroundColor: '#ddd',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    padding: 10,
  },
  placeholderText: { color: '#777', fontSize: 16, marginBottom: 10 },
  tipText: {
    fontSize: 14,
    color: '#444',
    fontStyle: 'italic',
    textAlign: 'center',
  },
  videoPreview: {
    height: 200,
    borderRadius: 10,
    marginBottom: 20,
    backgroundColor: '#000',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 30,
  },
  actionButton: {
    flexDirection: 'row',
    backgroundColor: '#0d6efd',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: { color: '#fff', marginLeft: 8, fontSize: 16 },
  analyzeButton: {
    backgroundColor: '#198754',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  analyzeText: { color: '#fff', fontSize: 18, fontWeight: '600' },
  progressContainer: { alignItems: 'center', marginBottom: 20 },
  progressText: { fontSize: 16, color: '#0d6efd', marginBottom: 10 },
});
