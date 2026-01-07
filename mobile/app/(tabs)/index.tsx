import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { GlassCard } from '../../src/components/GlassCard';
import { Button } from '../../src/components/Button';
import { useNeuroSim } from '../../src/stores/useNeuroSim';

export default function HomeScreen() {
  const router = useRouter();
  const { levels, setGameState, selectLevel } = useNeuroSim();

  const handleStartGame = () => {
    setGameState('level_briefing');
    router.push('/game');
  };

  const handleAnatomyLearning = () => {
    setGameState('anatomy_learning');
    router.push('/anatomy');
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>NeuroSim</Text>
          <Text style={styles.subtitle}>
            Endoscopic Endonasal Surgery Simulator
          </Text>
        </View>

        <GlassCard style={styles.heroCard}>
          <Text style={styles.heroTitle}>🧠 Train Your Skills</Text>
          <Text style={styles.heroDescription}>
            Master endoscopic techniques for pituitary adenoma resection with
            cavernous sinus invasion.
          </Text>
          <Button title="Start Training" onPress={handleStartGame} variant="primary" />
        </GlassCard>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionGrid}>
            <Pressable style={styles.actionCard} onPress={handleStartGame}>
              <Text style={styles.actionIcon}>🎮</Text>
              <Text style={styles.actionText}>Play Game</Text>
            </Pressable>
            <Pressable style={styles.actionCard} onPress={handleAnatomyLearning}>
              <Text style={styles.actionIcon}>📚</Text>
              <Text style={styles.actionText}>Learn Anatomy</Text>
            </Pressable>
            <Pressable style={styles.actionCard} onPress={() => router.push('/settings')}>
              <Text style={styles.actionIcon}>⚙️</Text>
              <Text style={styles.actionText}>Settings</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Levels</Text>
          {levels.slice(0, 3).map((level) => (
            <GlassCard key={level.id} style={styles.levelCard}>
              <View style={styles.levelHeader}>
                <Text style={styles.levelTitle}>
                  {level.unlocked ? '🔓' : '🔒'} {level.title}
                </Text>
                <Text style={[styles.difficulty, styles[`difficulty${level.difficulty}`]]}>
                  {level.difficulty}
                </Text>
              </View>
              <Text style={styles.levelDescription}>{level.description}</Text>
              {level.unlocked && (
                <Button
                  title="Play Level"
                  onPress={() => {
                    selectLevel(level.id);
                    router.push('/game');
                  }}
                  variant="secondary"
                  size="small"
                />
              )}
            </GlassCard>
          ))}
        </View>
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
    marginBottom: 24,
    alignItems: 'center',
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#ffffff',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#94a3b8',
    textAlign: 'center',
    marginTop: 8,
  },
  heroCard: {
    marginBottom: 24,
    padding: 24,
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 12,
  },
  heroDescription: {
    fontSize: 14,
    color: '#cbd5e1',
    lineHeight: 22,
    marginBottom: 20,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#ffffff',
    marginBottom: 16,
  },
  actionGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  actionCard: {
    flex: 1,
    backgroundColor: 'rgba(99, 102, 241, 0.1)',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(99, 102, 241, 0.2)',
  },
  actionIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  actionText: {
    fontSize: 12,
    color: '#cbd5e1',
    textAlign: 'center',
  },
  levelCard: {
    marginBottom: 12,
    padding: 16,
  },
  levelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  levelTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
    flex: 1,
  },
  levelDescription: {
    fontSize: 13,
    color: '#94a3b8',
    lineHeight: 20,
    marginBottom: 12,
  },
  difficulty: {
    fontSize: 11,
    fontWeight: '600',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    overflow: 'hidden',
  },
  difficultyBeginner: {
    backgroundColor: 'rgba(34, 197, 94, 0.2)',
    color: '#22c55e',
  },
  difficultyIntermediate: {
    backgroundColor: 'rgba(234, 179, 8, 0.2)',
    color: '#eab308',
  },
  difficultyAdvanced: {
    backgroundColor: 'rgba(249, 115, 22, 0.2)',
    color: '#f97316',
  },
  difficultyExpert: {
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    color: '#ef4444',
  },
});
