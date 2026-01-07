import { View, Text, StyleSheet, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { GlassCard } from '../../src/components/GlassCard';
import { Button } from '../../src/components/Button';
import { useNeuroSim } from '../../src/stores/useNeuroSim';

export default function GameScreen() {
  const router = useRouter();
  const { 
    gameState, 
    currentLevel, 
    levels, 
    score,
    vitals,
    currentInstrument,
    setGameState,
    startLevel,
    pauseGame,
    resumeGame,
    exitToMenu
  } = useNeuroSim();

  const currentLevelData = levels.find(l => l.id === currentLevel);

  const handleBack = () => {
    exitToMenu();
    router.push('/');
  };

  const renderGameState = () => {
    switch (gameState) {
      case 'level_briefing':
        return (
          <View style={styles.briefingContainer}>
            <GlassCard style={styles.briefingCard}>
              <Text style={styles.briefingTitle}>
                Level {currentLevel}: {currentLevelData?.title}
              </Text>
              <Text style={styles.briefingDifficulty}>
                Difficulty: {currentLevelData?.difficulty}
              </Text>
              <Text style={styles.briefingDescription}>
                {currentLevelData?.description}
              </Text>
              
              <View style={styles.objectivesSection}>
                <Text style={styles.objectivesTitle}>Objectives:</Text>
                {currentLevelData?.objectives.map((obj) => (
                  <View key={obj.id} style={styles.objectiveItem}>
                    <Text style={styles.objectiveBullet}>•</Text>
                    <Text style={styles.objectiveText}>{obj.title}</Text>
                  </View>
                ))}
              </View>
              
              <View style={styles.buttonRow}>
                <Button title="Start Level" onPress={startLevel} variant="primary" />
                <Button title="Back" onPress={handleBack} variant="secondary" />
              </View>
            </GlassCard>
          </View>
        );
        
      case 'playing':
        return (
          <View style={styles.gameContainer}>
            <View style={styles.gameHeader}>
              <GlassCard style={styles.statsCard}>
                <Text style={styles.statLabel}>Time</Text>
                <Text style={styles.statValue}>{Math.floor(score.timeElapsed / 60)}:{(score.timeElapsed % 60).toString().padStart(2, '0')}</Text>
              </GlassCard>
              <GlassCard style={styles.statsCard}>
                <Text style={styles.statLabel}>Instrument</Text>
                <Text style={styles.statValue}>{currentInstrument}</Text>
              </GlassCard>
            </View>
            
            <GlassCard style={styles.gameArea}>
              <Text style={styles.gameAreaText}>🔬</Text>
              <Text style={styles.gameAreaLabel}>Endoscope View</Text>
              <Text style={styles.gameAreaHint}>
                Mobile game controls coming soon.
                Use the web version for full gameplay.
              </Text>
            </GlassCard>
            
            <GlassCard style={styles.vitalsCard}>
              <Text style={styles.vitalsTitle}>Patient Vitals</Text>
              <View style={styles.vitalsGrid}>
                <View style={styles.vitalItem}>
                  <Text style={styles.vitalLabel}>HR</Text>
                  <Text style={styles.vitalValue}>{vitals.heartRate} bpm</Text>
                </View>
                <View style={styles.vitalItem}>
                  <Text style={styles.vitalLabel}>BP</Text>
                  <Text style={styles.vitalValue}>{vitals.systolicBP}/{vitals.diastolicBP}</Text>
                </View>
                <View style={styles.vitalItem}>
                  <Text style={styles.vitalLabel}>SpO2</Text>
                  <Text style={styles.vitalValue}>{vitals.spO2}%</Text>
                </View>
                <View style={styles.vitalItem}>
                  <Text style={styles.vitalLabel}>Blood Loss</Text>
                  <Text style={styles.vitalValue}>{vitals.bloodLoss}ml</Text>
                </View>
              </View>
            </GlassCard>
            
            <Button title="Pause" onPress={pauseGame} variant="secondary" />
          </View>
        );
        
      case 'paused':
        return (
          <View style={styles.pauseContainer}>
            <GlassCard style={styles.pauseCard}>
              <Text style={styles.pauseTitle}>⏸️ Paused</Text>
              <View style={styles.buttonColumn}>
                <Button title="Resume" onPress={resumeGame} variant="primary" />
                <Button title="Exit to Menu" onPress={handleBack} variant="secondary" />
              </View>
            </GlassCard>
          </View>
        );
        
      default:
        return (
          <View style={styles.defaultContainer}>
            <GlassCard style={styles.defaultCard}>
              <Text style={styles.defaultText}>
                Select a level from the home screen to begin.
              </Text>
              <Button title="Go to Home" onPress={() => router.push('/')} variant="primary" />
            </GlassCard>
          </View>
        );
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {renderGameState()}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0e27',
  },
  briefingContainer: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  briefingCard: {
    padding: 24,
  },
  briefingTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 8,
  },
  briefingDifficulty: {
    fontSize: 14,
    color: '#818cf8',
    marginBottom: 16,
  },
  briefingDescription: {
    fontSize: 14,
    color: '#cbd5e1',
    lineHeight: 22,
    marginBottom: 20,
  },
  objectivesSection: {
    marginBottom: 24,
  },
  objectivesTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
    marginBottom: 12,
  },
  objectiveItem: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  objectiveBullet: {
    color: '#818cf8',
    marginRight: 8,
    fontSize: 14,
  },
  objectiveText: {
    color: '#94a3b8',
    fontSize: 14,
    flex: 1,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
  },
  gameContainer: {
    flex: 1,
    padding: 16,
    gap: 16,
  },
  gameHeader: {
    flexDirection: 'row',
    gap: 12,
  },
  statsCard: {
    flex: 1,
    padding: 12,
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 12,
    color: '#94a3b8',
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  gameArea: {
    flex: 1,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gameAreaText: {
    fontSize: 64,
    marginBottom: 16,
  },
  gameAreaLabel: {
    fontSize: 18,
    fontWeight: '600',
    color: '#ffffff',
    marginBottom: 8,
  },
  gameAreaHint: {
    fontSize: 14,
    color: '#94a3b8',
    textAlign: 'center',
    lineHeight: 22,
  },
  vitalsCard: {
    padding: 16,
  },
  vitalsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#ffffff',
    marginBottom: 12,
  },
  vitalsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  vitalItem: {
    alignItems: 'center',
  },
  vitalLabel: {
    fontSize: 11,
    color: '#94a3b8',
  },
  vitalValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#22c55e',
  },
  pauseContainer: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  pauseCard: {
    padding: 32,
    alignItems: 'center',
  },
  pauseTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 24,
  },
  buttonColumn: {
    gap: 12,
    width: '100%',
  },
  defaultContainer: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  defaultCard: {
    padding: 24,
    alignItems: 'center',
  },
  defaultText: {
    fontSize: 16,
    color: '#94a3b8',
    textAlign: 'center',
    marginBottom: 20,
  },
});
