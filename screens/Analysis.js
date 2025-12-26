import { MaterialIcons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Video } from 'expo-av';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { API_URL, getSessionById } from '../src/api';

export default function AnalysisScreen() {
  const navigation = useNavigation();
  const route = useRoute();

  console.log('Analysis result:', result);
  console.log('Video URI:', videoUri);
  
  // Get params - could be from real-time or completed session
  const { sessionId, result, videoUri } = route.params || {};

  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Determine if this is a completed session that needs fetching
  const isCompletedSession = sessionId && !result;
  const isRealTimeAnalysis = result && videoUri;

  /* ---------------- FETCH COMPLETED SESSION ---------------- */
  useEffect(() => {
    if (!isCompletedSession) return;

    const fetchSession = async () => {
      setLoading(true);
      try {
        console.log('Fetching completed session:', sessionId);
        const data = await getSessionById(sessionId);
        console.log('Fetched session:', data);
        setSession(data);
      } catch (err) {
        console.error('Fetch error:', err.message || err);
        setError(err.message || 'Failed to load analysis');
      } finally {
        setLoading(false);
      }
    };

    fetchSession();
  }, [sessionId, isCompletedSession]);

  /* ---------------- PREPARE DATA ---------------- */
  // Determine which data source to use
  let actions = [];
  let finalVideoUri = null;

  if (isRealTimeAnalysis) {
    // Real-time analysis data
    actions = result?.actions || [];
    finalVideoUri = videoUri;
    
    // Check for error in result
    if (result?.error) {
      return (
        <View style={styles.container}>
          <View style={styles.errorBackground}>
            <View style={styles.errorContainer}>
              <View style={styles.errorIconContainer}>
                <MaterialIcons name="error-outline" size={80} color="#fff" />
              </View>
              <Text style={styles.errorTitle}>Analysis Error</Text>
              <Text style={styles.errorText}>{result.error}</Text>
              <TouchableOpacity style={styles.retryButton} onPress={() => navigation.goBack()}>
                <MaterialIcons name="refresh" size={20} color="#FF4757" style={styles.retryIcon} />
                <Text style={styles.retryText}>Try Again</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      );
    }
  } else if (session) {
    // Completed session data
    actions = session.actions || [];
    finalVideoUri = session.video_path
      ? `${API_URL}/${session.video_path.replace(/\\/g, '/')}`
      : null;
  }

  /* ---------------- LOADING ---------------- */
  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#7C4DFF" />
          <Text style={styles.loadingText}>Loading analysis...</Text>
        </View>
      </View>
    );
  }

  /* ---------------- ERROR ---------------- */
  if (error) {
    return (
      <View style={styles.container}>
        <View style={styles.errorBackground}>
          <View style={styles.errorContainer}>
            <View style={styles.errorIconContainer}>
              <MaterialIcons name="error-outline" size={80} color="#fff" />
            </View>
            <Text style={styles.errorTitle}>Error</Text>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity style={styles.retryButton} onPress={() => navigation.goBack()}>
              <MaterialIcons name="arrow-back" size={20} color="#FF4757" style={styles.retryIcon} />
              <Text style={styles.retryText}>Go Back</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }

  /* ---------------- MAIN UI ---------------- */
  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.headerBackground}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <MaterialIcons name="arrow-back" size={24} color="#5C6BC0" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Motion Analysis</Text>
          <View style={styles.headerBadge}>
            <MaterialIcons name="analytics" size={16} color="#5C6BC0" />
          </View>
        </View>
      </View>

      <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        {/* Video Preview */}
        <View style={styles.videoSection}>
          <View style={styles.videoContainer}>
            <View style={styles.videoPreview}>
              {finalVideoUri ? (
                <Video
                  source={{ uri: finalVideoUri }}
                  style={styles.videoThumbnail}
                  useNativeControls
                  resizeMode="contain"
                  shouldPlay={isRealTimeAnalysis}
                  isLooping={isRealTimeAnalysis}
                />
              ) : (
                <Image
                  source={{ uri: 'https://placehold.co/600x400?text=No+Video' }}
                  style={styles.videoThumbnail}
                />
              )}
              {!isRealTimeAnalysis && (
                <View style={styles.videoPlayButton}>
                  <MaterialIcons name="play-arrow" size={32} color="#fff" />
                </View>
              )}
            </View>
            <View style={styles.videoInfo}>
              <MaterialIcons name="videocam" size={20} color="#7C4DFF" />
              <Text style={styles.videoInfoText}>
                {isRealTimeAnalysis ? 'Real-time Analysis' : 'Recorded Session'}
              </Text>
            </View>
          </View>
        </View>

        {/* No Actions Message */}
        {actions.length === 0 && (
          <View style={styles.emptyContainer}>
            <MaterialIcons name="info-outline" size={60} color="#94A3B8" />
            <Text style={styles.emptyText}>No actions detected for this session.</Text>
          </View>
        )}

        {/* Predicted Actions */}
        {actions.map((action, index) => {
          const analysis = action.analysis || {};
          const jointFeedback = analysis.joint_feedback || {};

          return (
            <View key={index} style={styles.actionCardContainer}>
              {/* Main Action Card */}
              <View style={styles.actionCard}>
                <View style={styles.actionCardTop}>
                  <View style={styles.actionBadge}>
                    <MaterialIcons name="sports-tennis" size={20} color="#fff" />
                    <Text style={styles.actionBadgeText}>ACTION {index + 1}</Text>
                  </View>
                  <View style={styles.confidenceChip}>
                    <Text style={styles.confidenceChipText}>
                      {((action.confidence || 0) * 100).toFixed(0)}%
                    </Text>
                  </View>
                </View>
                
                <Text style={styles.actionText}>
                  {(action.label || 'Unknown').replace(/_/g, ' ').toUpperCase()}
                </Text>
                
                <View style={styles.confidenceSection}>
                  <Text style={styles.confidenceLabel}>Confidence Level</Text>
                  <View style={styles.confidenceBarContainer}>
                    <View style={styles.confidenceBar}>
                      <View style={[
                        styles.confidenceFill, 
                        { width: `${(action.confidence || 0) * 100}%` },
                        { 
                          backgroundColor: (action.confidence || 0) > 0.8 
                            ? '#00C853' 
                            : (action.confidence || 0) > 0.6 
                            ? '#FFA726' 
                            : '#FF5722' 
                        }
                      ]} />
                    </View>
                    <Text style={styles.confidenceText}>
                      {((action.confidence || 0) * 100).toFixed(1)}%
                    </Text>
                  </View>
                </View>
              </View>

              {/* General Feedback Card */}
              {analysis.general_feedback && (
                <View style={styles.feedbackWrapper}>
                  <View style={styles.feedbackCard}>
                    <View style={styles.feedbackHeader}>
                      <View style={[styles.feedbackIcon, { backgroundColor: '#FF6B9D' }]}>
                        <MaterialIcons name="feedback" size={18} color="#fff" />
                      </View>
                      <Text style={styles.feedbackTitle}>General Feedback</Text>
                      <View style={styles.feedbackDot} />
                    </View>
                    <View style={styles.feedbackContent}>
                      <Text style={styles.feedbackText}>
                        {analysis.general_feedback}
                      </Text>
                    </View>
                  </View>
                </View>
              )}

              {/* Joint Feedback Card */}
              {Object.keys(jointFeedback).length > 0 && (
                <View style={styles.feedbackWrapper}>
                  <View style={styles.feedbackCard}>
                    <View style={styles.feedbackHeader}>
                      <View style={[styles.feedbackIcon, { backgroundColor: '#42A5F5' }]}>
                        <MaterialIcons name="accessibility" size={18} color="#fff" />
                      </View>
                      <Text style={styles.feedbackTitle}>Joint Analysis</Text>
                      <View style={[styles.feedbackDot, { backgroundColor: '#42A5F5' }]} />
                    </View>
                    <View style={styles.feedbackContent}>
                      {Object.entries(jointFeedback).map(([joint, feedbackObj]) => (
                        <View key={joint} style={styles.jointSection}>
                          <View style={styles.jointHeader}>
                            <View style={styles.jointIconContainer}>
                              <MaterialIcons name="radio-button-checked" size={12} color="#42A5F5" />
                            </View>
                            <Text style={styles.jointName}>
                              {joint.replace(/_/g, ' ').toUpperCase()}
                            </Text>
                          </View>
                          <View style={styles.jointDetails}>
                            {Object.entries(feedbackObj).map(([msg, advice], idx) => (
                              <View key={idx} style={styles.jointFeedbackItem}>
                                <View style={styles.feedbackRow}>
                                  <Text style={styles.feedbackLabel}>{msg}:</Text>
                                  <Text style={styles.feedbackValue}>{advice}</Text>
                                </View>
                              </View>
                            ))}
                          </View>
                        </View>
                      ))}
                    </View>
                  </View>
                </View>
              )}
            </View>
          );
        })}

        <View style={styles.bottomPadding} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#64748B',
  },

  // Header Styles
  headerBackground: {
    backgroundColor: '#FFFFFF',
    paddingTop: 50,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 5,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1E293B',
    letterSpacing: 0.3,
  },
  headerBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },

  scrollContainer: {
    flex: 1,
  },

  // Error Styles
  errorBackground: {
    flex: 1,
    backgroundColor: '#FF4757',
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  errorIconContainer: {
    marginBottom: 24,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 50,
    padding: 20,
  },
  errorTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 16,
  },
  errorText: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 24,
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
  },
  retryIcon: { marginRight: 8 },
  retryText: { color: '#FF4757', fontSize: 16, fontWeight: '700' },

  // Empty State
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 40,
  },
  emptyText: {
    fontSize: 16,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 16,
  },

  // Video Section
  videoSection: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  videoContainer: {
    position: 'relative',
  },
  videoPreview: {
    position: 'relative',
    height: 220,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#000',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  videoThumbnail: {
    width: '100%',
    height: '100%',
  },
  videoPlayButton: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -28 }, { translateY: -28 }],
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(0,0,0,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  videoInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    paddingHorizontal: 4,
  },
  videoInfoText: {
    fontSize: 14,
    color: '#64748B',
    marginLeft: 8,
    fontWeight: '500',
  },

  // Action Card
  actionCardContainer: {
    marginHorizontal: 20,
    marginTop: 24,
  },
  actionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 8,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  actionCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  actionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#7C4DFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  actionBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 4,
    letterSpacing: 0.5,
  },
  confidenceChip: {
    backgroundColor: '#E8F5E8',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#C8E6C9',
  },
  confidenceChipText: {
    color: '#2E7D32',
    fontSize: 14,
    fontWeight: '700',
  },
  actionText: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1E293B',
    textAlign: 'center',
    marginBottom: 24,
  },
  confidenceSection: {
    alignItems: 'center',
  },
  confidenceLabel: {
    fontSize: 14,
    color: '#64748B',
    marginBottom: 8,
    fontWeight: '500',
  },
  confidenceBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  confidenceBar: {
    flex: 1,
    height: 6,
    backgroundColor: '#F1F5F9',
    borderRadius: 3,
    marginRight: 12,
  },
  confidenceFill: {
    height: '100%',
    borderRadius: 3,
  },
  confidenceText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1E293B',
    minWidth: 50,
  },

  // Feedback Cards
  feedbackWrapper: {
    marginTop: 16,
  },
  feedbackCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginTop: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  feedbackHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  feedbackIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  feedbackTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1E293B',
    flex: 1,
  },
  feedbackDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FF6B9D',
  },
  feedbackContent: {
    padding: 16,
  },
  feedbackText: {
    fontSize: 15,
    color: '#475569',
    lineHeight: 22,
  },

  // Joint Analysis
  jointSection: {
    marginBottom: 20,
  },
  jointHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  jointIconContainer: {
    marginRight: 8,
  },
  jointName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1E293B',
  },
  jointDetails: {
    paddingLeft: 20,
  },
  jointFeedbackItem: {
    marginBottom: 8,
  },
  feedbackRow: {
    flexDirection: 'column',
  },
  feedbackLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 2,
  },
  feedbackValue: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
  },

  bottomPadding: { height: 40 },
});