import { View, Text, StyleSheet, ScrollView, Switch, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState } from 'react';
import { GlassCard } from '../../src/components/GlassCard';
import { Button } from '../../src/components/Button';
import { useNeuroSim } from '../../src/stores/useNeuroSim';

export default function SettingsScreen() {
  const { resetGame, levels } = useNeuroSim();
  const [hapticFeedback, setHapticFeedback] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showTutorialHints, setShowTutorialHints] = useState(true);
  const [difficulty, setDifficulty] = useState<'normal' | 'challenging'>('normal');

  const completedLevels = levels.filter(l => l.completed).length;
  const totalLevels = levels.length;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>Settings</Text>
        </View>

        <GlassCard style={styles.progressCard}>
          <Text style={styles.progressTitle}>Your Progress</Text>
          <View style={styles.progressBar}>
            <View 
              style={[
                styles.progressFill, 
                { width: `${(completedLevels / totalLevels) * 100}%` }
              ]} 
            />
          </View>
          <Text style={styles.progressText}>
            {completedLevels} of {totalLevels} levels completed
          </Text>
        </GlassCard>

        <GlassCard style={styles.section}>
          <Text style={styles.sectionTitle}>Game Settings</Text>
          
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Haptic Feedback</Text>
              <Text style={styles.settingDescription}>Vibrate on collisions and events</Text>
            </View>
            <Switch
              value={hapticFeedback}
              onValueChange={setHapticFeedback}
              trackColor={{ false: '#374151', true: '#818cf8' }}
              thumbColor={hapticFeedback ? '#ffffff' : '#9ca3af'}
            />
          </View>
          
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Sound Effects</Text>
              <Text style={styles.settingDescription}>Enable audio feedback</Text>
            </View>
            <Switch
              value={soundEnabled}
              onValueChange={setSoundEnabled}
              trackColor={{ false: '#374151', true: '#818cf8' }}
              thumbColor={soundEnabled ? '#ffffff' : '#9ca3af'}
            />
          </View>
          
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Tutorial Hints</Text>
              <Text style={styles.settingDescription}>Show guidance during gameplay</Text>
            </View>
            <Switch
              value={showTutorialHints}
              onValueChange={setShowTutorialHints}
              trackColor={{ false: '#374151', true: '#818cf8' }}
              thumbColor={showTutorialHints ? '#ffffff' : '#9ca3af'}
            />
          </View>
        </GlassCard>

        <GlassCard style={styles.section}>
          <Text style={styles.sectionTitle}>Difficulty</Text>
          <View style={styles.difficultyOptions}>
            <Pressable
              style={[
                styles.difficultyOption,
                difficulty === 'normal' && styles.difficultySelected
              ]}
              onPress={() => setDifficulty('normal')}
            >
              <Text style={[
                styles.difficultyLabel,
                difficulty === 'normal' && styles.difficultyLabelSelected
              ]}>
                Normal
              </Text>
              <Text style={styles.difficultyDesc}>
                Standard collision detection and vitals response
              </Text>
            </Pressable>
            <Pressable
              style={[
                styles.difficultyOption,
                difficulty === 'challenging' && styles.difficultySelected
              ]}
              onPress={() => setDifficulty('challenging')}
            >
              <Text style={[
                styles.difficultyLabel,
                difficulty === 'challenging' && styles.difficultyLabelSelected
              ]}>
                Challenging
              </Text>
              <Text style={styles.difficultyDesc}>
                Stricter scoring and faster vital deterioration
              </Text>
            </Pressable>
          </View>
        </GlassCard>

        <GlassCard style={styles.section}>
          <Text style={styles.sectionTitle}>About</Text>
          <View style={styles.aboutItem}>
            <Text style={styles.aboutLabel}>Version</Text>
            <Text style={styles.aboutValue}>1.0.0</Text>
          </View>
          <View style={styles.aboutItem}>
            <Text style={styles.aboutLabel}>Developer</Text>
            <Text style={styles.aboutValue}>NeuroSim Team</Text>
          </View>
        </GlassCard>

        <GlassCard style={styles.dangerSection}>
          <Text style={styles.dangerTitle}>⚠️ Danger Zone</Text>
          <Text style={styles.dangerDescription}>
            Reset all progress and return to the initial state. This action cannot be undone.
          </Text>
          <Button
            title="Reset All Progress"
            onPress={resetGame}
            variant="danger"
          />
        </GlassCard>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0e27',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 100,
  },
  header: {
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  progressCard: {
    padding: 20,
    marginBottom: 20,
  },
  progressTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
    marginBottom: 12,
  },
  progressBar: {
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#818cf8',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 14,
    color: '#94a3b8',
  },
  section: {
    padding: 20,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#ffffff',
    marginBottom: 16,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  settingInfo: {
    flex: 1,
    marginRight: 16,
  },
  settingLabel: {
    fontSize: 15,
    fontWeight: '500',
    color: '#ffffff',
  },
  settingDescription: {
    fontSize: 13,
    color: '#94a3b8',
    marginTop: 2,
  },
  difficultyOptions: {
    gap: 12,
  },
  difficultyOption: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  difficultySelected: {
    borderColor: '#818cf8',
    backgroundColor: 'rgba(99, 102, 241, 0.15)',
  },
  difficultyLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#94a3b8',
    marginBottom: 4,
  },
  difficultyLabelSelected: {
    color: '#818cf8',
  },
  difficultyDesc: {
    fontSize: 13,
    color: '#64748b',
  },
  aboutItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  aboutLabel: {
    fontSize: 15,
    color: '#94a3b8',
  },
  aboutValue: {
    fontSize: 15,
    color: '#ffffff',
  },
  dangerSection: {
    padding: 20,
    borderColor: 'rgba(239, 68, 68, 0.3)',
    borderWidth: 1,
  },
  dangerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ef4444',
    marginBottom: 8,
  },
  dangerDescription: {
    fontSize: 14,
    color: '#fca5a5',
    marginBottom: 16,
    lineHeight: 20,
  },
});
