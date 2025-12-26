import { useFocusEffect } from '@react-navigation/native';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  SectionList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { getSessions } from '../src/api';

function SessionHistory({ navigation }) {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchSessions = async () => {
    try {
      setLoading(true);
      const data = await getSessions();
        
        // Handle if API returns {sessions: [...]} or directly [...]
        const sessionsArray = data.sessions || data;
        
        

        if (!sessionsArray.length) {
          setSessions([]);
          return;
        }

        // Group sessions by month-year
        const grouped = sessionsArray.reduce((acc, session) => {
          const dateObj = new Date(session.timestamp);
          const monthYear = dateObj.toLocaleString('default', { month: 'long', year: 'numeric' });
          
          if (!acc[monthYear]) acc[monthYear] = [];
          
          console.log(`Session ID: ${session._id}, Timestamp: ${session.timestamp}`);
          
          acc[monthYear].push({
            id: session._id || session.id,
            type: session.type || 'Unknown',
            score: session.score || 0,
            timestamp: session.timestamp,
          });

          return acc;
        }, {});

        const sections = Object.keys(grouped).map(key => ({
          title: key,
          data: grouped[key],
        }));
        
        

        setSessions(sections);
      } catch (error) {
        console.error('Error fetching sessions:', error);
        Alert.alert('Error', 'Failed to load session history');
      } finally {
        setLoading(false);
      }
    };

  // Reload sessions when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      fetchSessions();
    }, [])
  );

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
  };

  const formatDate = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric' 
    });
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#6C63FF" />
        <Text style={styles.loadingText}>Loading sessions...</Text>
      </View>
    );
  }

  if (!sessions.length) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyText}>No session history found.</Text>
        <Text style={styles.emptySubtext}>Your completed sessions will appear here</Text>
      </View>
    );
  }
   

  return (
    <View style={styles.container}>
      <SectionList
        sections={sessions}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.sessionItem}
            onPress={() => {
              
              navigation.navigate('Analysis', {sessionId: item.id});
            }}
            activeOpacity={0.7}
          >
            <View style={styles.sessionContent}>
              <View style={styles.iconContainer}>
                <View style={styles.icon}>
                  <Text style={styles.iconText}>📊</Text>
                </View>
              </View>
              <View style={styles.sessionInfo}>
                <Text style={styles.sessionDate}>{formatDate(item.timestamp)}</Text>
                <Text style={styles.sessionTime}>{formatTime(item.timestamp)}</Text>
              </View>
              <View style={styles.arrowContainer}>
                <Text style={styles.arrow}>›</Text>
              </View>
            </View>
          </TouchableOpacity>
        )}
        renderSectionHeader={({ section: { title } }) => (
          <View style={styles.sectionHeaderContainer}>
            <Text style={styles.sectionHeader}>{title}</Text>
          </View>
        )}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#F8F9FA',
  },
  center: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
  },
  listContent: {
    padding: 16,
  },
  sessionItem: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  sessionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  iconContainer: {
    marginRight: 16,
  },
  icon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F0EFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconText: {
    fontSize: 24,
  },
  sessionInfo: {
    flex: 1,
  },
  sessionDate: { 
    fontWeight: '600', 
    fontSize: 17,
    color: '#1A1A1A',
    marginBottom: 4,
  },
  sessionTime: { 
    color: '#666',
    fontSize: 14,
  },
  arrowContainer: {
    marginLeft: 8,
  },
  arrow: {
    fontSize: 28,
    color: '#CCCCCC',
    fontWeight: '300',
  },
  sectionHeaderContainer: {
    marginBottom: 12,
    marginTop: 8,
  },
  sectionHeader: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1A1A1A',
    paddingVertical: 8,
  },
});

export default SessionHistory;