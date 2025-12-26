import { MaterialIcons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import {
  Dimensions,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";

const { width } = Dimensions.get('window');

export default function HomeScreen({ navigation }) {
  const [user, setUser] = useState(null);
  const [expandedSection, setExpandedSection] = useState(null);
  const [currentTip, setCurrentTip] = useState(0);
  const [completedLessons, setCompletedLessons] = useState(new Set());
  const [selectedRule, setSelectedRule] = useState(0);

  const dailyTips = [
    {
      title: "Grip Technique",
      content: "Hold the racket like shaking hands. Your grip should be firm but relaxed, allowing for quick wrist movements.",
      icon: "🤝"
    },
    {
      title: "Court Position",
      content: "Always return to the center of your court after each shot. This gives you the best coverage for your opponent's next move.",
      icon: "📍"
    },
    {
      title: "Footwork Basics", 
      content: "Use small, quick steps to position yourself. Keep your weight on the balls of your feet for faster reactions.",
      icon: "👟"
    },
    {
      title: "Watch the Shuttle",
      content: "Keep your eyes on the shuttlecock at all times, not on your opponent. This improves timing and accuracy.",
      icon: "👀"
    }
  ];

  const basicRules = [
    {
      title: "Court Dimensions",
      content: "Singles court: 13.4m x 5.18m. Doubles court: 13.4m x 6.1m. Net height: 1.55m at edges, 1.524m at center.",
      visual: "📏"
    },
    {
      title: "Scoring System", 
      content: "Games played to 21 points. Must win by 2 points. If 29-29, next point wins. Best of 3 games wins match.",
      visual: "🎯"
    },
    {
      title: "Service Rules",
      content: "Serve underhand below waist level. Shuttle must land in opposite service box. Server continues until they lose a rally.",
      visual: "🏸"
    },
    {
      title: "Faults",
      content: "Hitting shuttle twice, touching net, shuttle hitting ground, serving overhand, or stepping on lines during serve.",
      visual: "⚠️"
    }
  ];

  const techniques = [
    {
      category: "Serves",
      lessons: [
        {
          title: "High Serve",
          description: "Defensive serve that goes high and deep to the back of the court",
          steps: ["Stand sideways to net", "Low to high swing", "Contact below waist", "Follow through upward"],
          tip: "Use in singles to push opponent back"
        },
        {
          title: "Low Serve", 
          description: "Attacking serve that barely clears the net",
          steps: ["Gentle grip pressure", "Minimal backswing", "Contact early", "Short follow-through"],
          tip: "Use in doubles to create attack opportunities"
        }
      ]
    },
    {
      category: "Clears",
      lessons: [
        {
          title: "Defensive Clear",
          description: "High, deep shot to the back corners",
          steps: ["Early preparation", "High contact point", "Full arm extension", "Upward follow-through"],
          tip: "Gives you time to recover position"
        },
        {
          title: "Attack Clear",
          description: "Fast, flat clear to surprise opponent",
          steps: ["Quick preparation", "Firm wrist snap", "Forward trajectory", "Deceptive follow-through"],
          tip: "Use when opponent expects a drop shot"
        }
      ]
    }
  ];

  const strategies = [
    {
      type: "Singles Strategy",
      points: [
        "Move your opponent around the court - use length and width",
        "Play to the back corners to tire your opponent",
        "Use drop shots to bring opponent forward, then clear deep",
        "Vary your shots to keep opponent guessing"
      ]
    },
    {
      type: "Doubles Strategy", 
      points: [
        "Maintain attacking formation when possible (front/back)",
        "Use low serves to create attacking opportunities",
        "Play flat, fast shots to keep shuttle down",
        "Communicate constantly with your partner"
      ]
    }
  ];

  const equipment = [
    {
      item: "Racket Weight",
      guide: "Lighter (80-85g) for speed and maneuverability. Heavier (85-95g) for power and stability.",
      recommendation: "Beginners: Start with medium weight (85-88g)"
    },
    {
      item: "String Tension",
      guide: "Lower tension (18-22 lbs) for power. Higher tension (24-28 lbs) for control.",
      recommendation: "Beginners: 20-24 lbs for balance of power and control"
    }
  ];

  // Load user data
  const loadUser = async () => {
    const storedUser = await AsyncStorage.getItem("user");
    if (storedUser) setUser(JSON.parse(storedUser));
  };

  useEffect(() => {
    loadUser();
  }, []);

  const toggleSection = (section) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  const nextTip = () => {
    setCurrentTip((prev) => (prev + 1) % dailyTips.length);
  };

  const toggleLesson = (lessonId) => {
    const newCompleted = new Set(completedLessons);
    if (newCompleted.has(lessonId)) {
      newCompleted.delete(lessonId);
    } else {
      newCompleted.add(lessonId);
    }
    setCompletedLessons(newCompleted);
  };

  const renderTechniqueSection = () => (
    <View style={styles.section}>
      {techniques.map((category, categoryIndex) => (
        <View key={categoryIndex} style={styles.categoryCard}>
          <View style={styles.categoryHeader}>
            <Text style={styles.categoryTitle}>{category.category}</Text>
          </View>
          
          <View style={styles.lessonsContainer}>
            {category.lessons.map((lesson, lessonIndex) => {
              const lessonId = `${categoryIndex}-${lessonIndex}`;
              return (
                <View key={lessonIndex} style={styles.lessonCard}>
                  <View style={styles.lessonHeader}>
                    <Text style={styles.lessonTitle}>{lesson.title}</Text>
                    <TouchableOpacity
                      onPress={() => toggleLesson(lessonId)}
                      style={styles.checkButton}
                    >
                      <MaterialIcons 
                        name={completedLessons.has(lessonId) ? "check-circle" : "radio-button-unchecked"} 
                        size={24} 
                        color={completedLessons.has(lessonId) ? "#28a745" : "#6c757d"} 
                      />
                    </TouchableOpacity>
                  </View>
                  
                  <Text style={styles.lessonDescription}>{lesson.description}</Text>
                  
                  <View style={styles.stepsContainer}>
                    <Text style={styles.stepsTitle}>Steps:</Text>
                    {lesson.steps.map((step, stepIndex) => (
                      <Text key={stepIndex} style={styles.stepText}>
                        {stepIndex + 1}. {step}
                      </Text>
                    ))}
                  </View>
                  
                  <View style={styles.tipContainer}>
                    <MaterialIcons name="lightbulb-outline" size={16} color="#ffc107" />
                    <Text style={styles.tipLabel}>Pro Tip: </Text>
                    <Text style={styles.tipText}>{lesson.tip}</Text>
                  </View>
                </View>
              );
            })}
          </View>
        </View>
      ))}
    </View>
  );

  return (
    <View style={styles.container}>
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header with User Info - Now inside ScrollView */}
        <View style={styles.header}>
          <View style={styles.userInfo}>
            <Image
              source={{ uri: "https://placehold.co/100x100?text=👤" }}
              style={styles.avatar}
            />
            <View>
              <Text style={styles.greeting}>Welcome Back,</Text>
              <Text style={styles.username}>{user?.name || "Guest"}</Text>
            </View>
          </View>
          <Text style={styles.subtitle}>🏸 Master badminton with expert knowledge</Text>
        </View>

        {/* Daily Tip Card */}
        <View style={styles.dailyTipCard}>
          <View style={styles.tipHeader}>
            <View style={styles.tipIconContainer}>
              <Text style={styles.tipEmoji}>{dailyTips[currentTip].icon}</Text>
            </View>
            <View style={styles.tipTitleContainer}>
              <Text style={styles.tipTitle}>Daily Tip: {dailyTips[currentTip].title}</Text>
              <TouchableOpacity onPress={nextTip} style={styles.nextTipButton}>
                <Text style={styles.nextTipText}>Next Tip →</Text>
              </TouchableOpacity>
            </View>
          </View>
          <Text style={styles.tipContent}>{dailyTips[currentTip].content}</Text>
        </View>

        {/* Basic Rules Section */}
        <TouchableOpacity 
          style={styles.sectionHeader}
          onPress={() => toggleSection('rules')}
        >
          <View style={styles.sectionTitleContainer}>
            <MaterialIcons name="menu-book" size={24} color="#0d6efd" />
            <Text style={styles.sectionTitle}>Basic Rules & Scoring</Text>
          </View>
          <MaterialIcons 
            name={expandedSection === 'rules' ? "expand-less" : "expand-more"} 
            size={24} 
            color="#666" 
          />
        </TouchableOpacity>

        {expandedSection === 'rules' && (
          <View style={styles.section}>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              style={styles.ruleTabsContainer}
            >
              {basicRules.map((rule, index) => (
                <TouchableOpacity
                  key={index}
                  onPress={() => setSelectedRule(index)}
                  style={[
                    styles.ruleTab,
                    selectedRule === index && styles.activeRuleTab
                  ]}
                >
                  <Text style={[
                    styles.ruleTabText,
                    selectedRule === index && styles.activeRuleTabText
                  ]}>
                    {rule.title}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            
            <View style={styles.ruleContent}>
              <Text style={styles.ruleEmoji}>{basicRules[selectedRule].visual}</Text>
              <Text style={styles.ruleTitle}>{basicRules[selectedRule].title}</Text>
              <Text style={styles.ruleText}>{basicRules[selectedRule].content}</Text>
            </View>
          </View>
        )}

        {/* Techniques Section */}
        <TouchableOpacity 
          style={styles.sectionHeader}
          onPress={() => toggleSection('techniques')}
        >
          <View style={styles.sectionTitleContainer}>
            <MaterialIcons name="track-changes" size={24} color="#28a745" />
            <Text style={styles.sectionTitle}>Techniques & Skills</Text>
          </View>
          <MaterialIcons 
            name={expandedSection === 'techniques' ? "expand-less" : "expand-more"} 
            size={24} 
            color="#666" 
          />
        </TouchableOpacity>

        {expandedSection === 'techniques' && renderTechniqueSection()}

        {/* Strategy Section */}
        <TouchableOpacity 
          style={styles.sectionHeader}
          onPress={() => toggleSection('strategy')}
        >
          <View style={styles.sectionTitleContainer}>
            <MaterialIcons name="emoji-events" size={24} color="#6f42c1" />
            <Text style={styles.sectionTitle}>Game Strategy</Text>
          </View>
          <MaterialIcons 
            name={expandedSection === 'strategy' ? "expand-less" : "expand-more"} 
            size={24} 
            color="#666" 
          />
        </TouchableOpacity>

        {expandedSection === 'strategy' && (
          <View style={styles.section}>
            {strategies.map((strategy, index) => (
              <View key={index} style={styles.strategyCard}>
                <Text style={styles.strategyTitle}>{strategy.type}</Text>
                {strategy.points.map((point, pointIndex) => (
                  <View key={pointIndex} style={styles.strategyPoint}>
                    <Text style={styles.bullet}>•</Text>
                    <Text style={styles.pointText}>{point}</Text>
                  </View>
                ))}
              </View>
            ))}
          </View>
        )}

        {/* Equipment Section */}
        <TouchableOpacity 
          style={styles.sectionHeader}
          onPress={() => toggleSection('equipment')}
        >
          <View style={styles.sectionTitleContainer}>
            <MaterialIcons name="sports-tennis" size={24} color="#fd7e14" />
            <Text style={styles.sectionTitle}>Equipment Guide</Text>
          </View>
          <MaterialIcons 
            name={expandedSection === 'equipment' ? "expand-less" : "expand-more"} 
            size={24} 
            color="#666" 
          />
        </TouchableOpacity>

        {expandedSection === 'equipment' && (
          <View style={styles.section}>
            {equipment.map((item, index) => (
              <View key={index} style={styles.equipmentCard}>
                <Text style={styles.equipmentTitle}>{item.item}</Text>
                <Text style={styles.equipmentGuide}>{item.guide}</Text>
                <View style={styles.recommendationContainer}>
                  <MaterialIcons name="info-outline" size={16} color="#fd7e14" />
                  <Text style={styles.recommendationLabel}>Recommendation: </Text>
                  <Text style={styles.recommendationText}>{item.recommendation}</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Progress Summary */}
        <View style={styles.progressCard}>
          <Text style={styles.progressEmoji}>🎯</Text>
          <Text style={styles.progressTitle}>Keep Practicing!</Text>
          <Text style={styles.progressText}>
            You've completed {completedLessons.size} lessons. Every technique learned makes you a better player.
          </Text>
          <Text style={styles.progressHint}>
            Tap the circles next to lessons to mark them as completed
          </Text>
        </View>
      </ScrollView>

      {/* Floating Action Button - keeping original functionality */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate("Record")}
      >
        <MaterialIcons name="add" size={30} color="white" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f9fa",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 20,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#e9ecef",
  },
  userInfo: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginRight: 15,
    backgroundColor: "#eee",
  },
  greeting: {
    fontSize: 16,
    color: "#666",
  },
  username: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#0d6efd",
  },
  subtitle: {
    fontSize: 16,
    color: "#888",
  },
  dailyTipCard: {
    backgroundColor: "#fff3cd",
    borderRadius: 15,
    padding: 20,
    marginHorizontal: 20,
    marginTop: 20,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: "#ffc107",
  },
  tipHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 15,
  },
  tipIconContainer: {
    marginRight: 15,
  },
  tipEmoji: {
    fontSize: 32,
  },
  tipTitleContainer: {
    flex: 1,
  },
  tipTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#856404",
    marginBottom: 8,
  },
  nextTipButton: {
    backgroundColor: "#ffc107",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    alignSelf: "flex-start",
  },
  nextTipText: {
    color: "#856404",
    fontSize: 12,
    fontWeight: "600",
  },
  tipContent: {
    fontSize: 14,
    color: "#856404",
    lineHeight: 20,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#e9ecef",
    marginBottom: 10,
  },
  sectionTitleContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginLeft: 10,
    color: "#333",
  },
  section: {
    marginBottom: 20,
    paddingHorizontal: 20,
  },
  ruleTabsContainer: {
    marginBottom: 15,
  },
  ruleTab: {
    backgroundColor: "#e9ecef",
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 10,
  },
  activeRuleTab: {
    backgroundColor: "#0d6efd",
  },
  ruleTabText: {
    fontSize: 12,
    color: "#6c757d",
    fontWeight: "500",
  },
  activeRuleTabText: {
    color: "#fff",
  },
  ruleContent: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 20,
    alignItems: "center",
  },
  ruleEmoji: {
    fontSize: 40,
    marginBottom: 15,
  },
  ruleTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 10,
    color: "#333",
  },
  ruleText: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
    lineHeight: 20,
  },
  categoryCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    marginBottom: 15,
    overflow: "hidden",
  },
  categoryHeader: {
    backgroundColor: "#28a745",
    padding: 15,
  },
  categoryTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#fff",
  },
  lessonsContainer: {
    padding: 15,
  },
  lessonCard: {
    backgroundColor: "#f8f9fa",
    borderRadius: 8,
    padding: 15,
    marginBottom: 10,
  },
  lessonHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 10,
  },
  lessonTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    flex: 1,
  },
  checkButton: {
    padding: 5,
  },
  lessonDescription: {
    fontSize: 14,
    color: "#666",
    marginBottom: 10,
    lineHeight: 18,
  },
  stepsContainer: {
    marginBottom: 10,
  },
  stepsTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    marginBottom: 5,
  },
  stepText: {
    fontSize: 12,
    color: "#666",
    marginBottom: 2,
    lineHeight: 16,
  },
  tipContainer: {
    backgroundColor: "#e7f3ff",
    borderRadius: 6,
    padding: 10,
    flexDirection: "row",
    alignItems: "flex-start",
  },
  tipLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#0d6efd",
    marginLeft: 5,
  },
  tipText: {
    fontSize: 12,
    color: "#0d6efd",
    flex: 1,
    lineHeight: 16,
  },
  strategyCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 20,
    marginBottom: 15,
  },
  strategyTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#6f42c1",
    marginBottom: 15,
  },
  strategyPoint: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  bullet: {
    fontSize: 16,
    color: "#6f42c1",
    marginRight: 10,
    marginTop: 2,
  },
  pointText: {
    fontSize: 14,
    color: "#666",
    flex: 1,
    lineHeight: 18,
  },
  equipmentCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 20,
    marginBottom: 15,
  },
  equipmentTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#fd7e14",
    marginBottom: 10,
  },
  equipmentGuide: {
    fontSize: 14,
    color: "#666",
    lineHeight: 18,
    marginBottom: 10,
  },
  recommendationContainer: {
    backgroundColor: "#fff3e0",
    borderRadius: 8,
    padding: 12,
    flexDirection: "row",
    alignItems: "flex-start",
  },
  recommendationLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#fd7e14",
    marginLeft: 5,
  },
  recommendationText: {
    fontSize: 12,
    color: "#fd7e14",
    flex: 1,
    lineHeight: 16,
  },
  progressCard: {
    backgroundColor: "#e8f5e8",
    borderRadius: 15,
    padding: 20,
    alignItems: "center",
    marginTop: 20,
    marginHorizontal: 20,
  },
  progressEmoji: {
    fontSize: 40,
    marginBottom: 10,
  },
  progressTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#28a745",
    marginBottom: 10,
  },
  progressText: {
    fontSize: 14,
    color: "#28a745",
    textAlign: "center",
    marginBottom: 8,
    lineHeight: 18,
  },
  progressHint: {
    fontSize: 12,
    color: "#6c757d",
    textAlign: "center",
  },
  fab: {
    position: "absolute",
    right: 20,
    bottom: 30,
    backgroundColor: "#0d6efd",
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    elevation: 6,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
  },
});