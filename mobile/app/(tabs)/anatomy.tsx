import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GlassCard } from '../../src/components/GlassCard';

interface AnatomyTopic {
  id: string;
  title: string;
  icon: string;
  description: string;
  structures: string[];
}

const anatomyTopics: AnatomyTopic[] = [
  {
    id: 'nasal',
    title: 'Nasal Cavity',
    icon: '👃',
    description: 'The nasal passage provides the corridor for endoscopic access to the sphenoid sinus.',
    structures: ['Inferior Turbinate', 'Middle Turbinate', 'Superior Turbinate', 'Nasal Septum'],
  },
  {
    id: 'sphenoid',
    title: 'Sphenoid Sinus',
    icon: '🦴',
    description: 'The sphenoid sinus provides access to the sella turcica and pituitary gland.',
    structures: ['Sphenoid Ostium', 'Sphenoid Rostrum', 'Sella Floor', 'Carotid Prominence'],
  },
  {
    id: 'cavernous',
    title: 'Cavernous Sinus',
    icon: '🧠',
    description: 'Critical venous structure lateral to the sella containing the internal carotid artery.',
    structures: ['Medial Wall', 'Internal Carotid Artery', 'Cranial Nerves III, IV, VI', 'Ophthalmic Division (V1)'],
  },
  {
    id: 'pituitary',
    title: 'Pituitary Gland',
    icon: '🔬',
    description: 'The master endocrine gland located in the sella turcica.',
    structures: ['Anterior Pituitary', 'Posterior Pituitary', 'Pituitary Stalk', 'Diaphragma Sellae'],
  },
  {
    id: 'vessels',
    title: 'Vascular Anatomy',
    icon: '❤️',
    description: 'Critical vascular structures that must be preserved during surgery.',
    structures: ['Internal Carotid Artery', 'Cavernous Segment', 'Ophthalmic Artery', 'Superior Hypophyseal Arteries'],
  },
];

export default function AnatomyScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>Anatomy Learning</Text>
          <Text style={styles.subtitle}>
            Study the key anatomical structures for endoscopic endonasal surgery
          </Text>
        </View>

        <GlassCard style={styles.infoCard}>
          <Text style={styles.infoTitle}>📚 Educational Module</Text>
          <Text style={styles.infoText}>
            Understanding anatomy is critical for safe surgical navigation. 
            Review each structure before attempting the simulation levels.
          </Text>
        </GlassCard>

        <View style={styles.topicsContainer}>
          {anatomyTopics.map((topic) => (
            <Pressable key={topic.id}>
              <GlassCard style={styles.topicCard}>
                <View style={styles.topicHeader}>
                  <Text style={styles.topicIcon}>{topic.icon}</Text>
                  <Text style={styles.topicTitle}>{topic.title}</Text>
                </View>
                <Text style={styles.topicDescription}>{topic.description}</Text>
                <View style={styles.structuresContainer}>
                  <Text style={styles.structuresLabel}>Key Structures:</Text>
                  {topic.structures.map((structure, index) => (
                    <View key={index} style={styles.structureItem}>
                      <Text style={styles.structureBullet}>•</Text>
                      <Text style={styles.structureText}>{structure}</Text>
                    </View>
                  ))}
                </View>
              </GlassCard>
            </Pressable>
          ))}
        </View>

        <GlassCard style={styles.warningCard}>
          <Text style={styles.warningTitle}>⚠️ Critical Reminder</Text>
          <Text style={styles.warningText}>
            The internal carotid artery (ICA) runs through the cavernous sinus. 
            Injury to the ICA during surgery can result in catastrophic hemorrhage. 
            Always identify the carotid prominence before proceeding with resection.
          </Text>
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
  subtitle: {
    fontSize: 14,
    color: '#94a3b8',
    marginTop: 8,
  },
  infoCard: {
    padding: 20,
    marginBottom: 20,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#ffffff',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: '#cbd5e1',
    lineHeight: 22,
  },
  topicsContainer: {
    gap: 16,
    marginBottom: 20,
  },
  topicCard: {
    padding: 20,
  },
  topicHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  topicIcon: {
    fontSize: 28,
    marginRight: 12,
  },
  topicTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#ffffff',
  },
  topicDescription: {
    fontSize: 14,
    color: '#cbd5e1',
    lineHeight: 22,
    marginBottom: 16,
  },
  structuresContainer: {
    backgroundColor: 'rgba(99, 102, 241, 0.1)',
    borderRadius: 12,
    padding: 16,
  },
  structuresLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#818cf8',
    marginBottom: 8,
  },
  structureItem: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  structureBullet: {
    color: '#818cf8',
    marginRight: 8,
  },
  structureText: {
    fontSize: 13,
    color: '#e2e8f0',
  },
  warningCard: {
    padding: 20,
    borderColor: 'rgba(239, 68, 68, 0.5)',
    borderWidth: 1,
  },
  warningTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ef4444',
    marginBottom: 8,
  },
  warningText: {
    fontSize: 14,
    color: '#fca5a5',
    lineHeight: 22,
  },
});
