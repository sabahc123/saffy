import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { saveTopicSettings } from '@/utils/topic-direction';

export default function CreateTopicScreen() {
  const router = useRouter();
  const [topicName, setTopicName] = useState('');
  const [twoWay, setTwoWay] = useState(false);
  const [questionSideName, setQuestionSideName] = useState('');
  const [answerSideName, setAnswerSideName] = useState('');

  async function createTopic() {
    await saveTopicSettings(topicName, {
      twoWay,
      questionSideName,
      answerSideName,
    });

    router.push({
      pathname: '/add-content',
      params: { topicName },
    });
  }

  return (

    <View style={styles.container}>
        <Pressable onPress={() => router.back()}>
        <Text style={styles.backButton}>← Back</Text>
        </Pressable>
      <Text style={styles.title}>Create a topic</Text>

      <Text style={styles.subtitle}>
        What would you like to learn?
      </Text>

      <TextInput
        style={styles.input}
        placeholder="e.g. French Vocabulary"
        value={topicName}
        onChangeText={setTopicName}
      />

      <Text style={styles.sectionLabel}>How should Saffy test you?</Text>

      <View style={styles.choiceRow}>
        <Pressable
          style={[styles.choice, !twoWay && styles.choiceSelected]}
          onPress={() => setTwoWay(false)}
        >
          <Text style={[styles.choiceTitle, !twoWay && styles.choiceTitleSelected]}>
            One way
          </Text>
          <Text style={[styles.choiceHint, !twoWay && styles.choiceHintSelected]}>
            Question → Answer
          </Text>
        </Pressable>

        <Pressable
          style={[styles.choice, twoWay && styles.choiceSelected]}
          onPress={() => setTwoWay(true)}
        >
          <Text style={[styles.choiceTitle, twoWay && styles.choiceTitleSelected]}>
            Both ways
          </Text>
          <Text style={[styles.choiceHint, twoWay && styles.choiceHintSelected]}>
            Question ⇄ Answer
          </Text>
        </Pressable>
      </View>

      {twoWay && (
        <>
          <Text style={styles.sideHint}>
            Optionally name each side, e.g. French and English.
          </Text>

          <View style={styles.sideRow}>
            <TextInput
              style={[styles.input, styles.sideInput]}
              placeholder="Question side"
              value={questionSideName}
              onChangeText={setQuestionSideName}
            />
            <TextInput
              style={[styles.input, styles.sideInput]}
              placeholder="Answer side"
              value={answerSideName}
              onChangeText={setAnswerSideName}
            />
          </View>
        </>
      )}

      <Pressable
        style={styles.createButton}
        onPress={createTopic}
      >
        <Text style={styles.createButtonText}>Create Topic</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    backgroundColor: '#FFFFFF',
  },

  backButton: {
    fontSize: 16,
    marginTop: 40,
    marginBottom: 30,
},

  title: {
    fontSize: 28,
    fontWeight: '600',
    marginTop: 0,
    marginBottom: 8,
  },

  subtitle: {
    fontSize: 16,
  },

  input: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
    marginTop: 24,
  },

  sectionLabel: {
    fontSize: 16,
    fontWeight: '500',
    marginTop: 24,
    marginBottom: 10,
  },

  choiceRow: {
    flexDirection: 'row',
    gap: 12,
  },

  choice: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
  },

  choiceSelected: {
    backgroundColor: '#000000',
    borderColor: '#000000',
  },

  choiceTitle: {
    fontSize: 16,
    fontWeight: '600',
  },

  choiceTitleSelected: {
    color: '#FFFFFF',
  },

  choiceHint: {
    fontSize: 13,
    color: '#777777',
    marginTop: 4,
  },

  choiceHintSelected: {
    color: '#DDDDDD',
  },

  sideHint: {
    fontSize: 13,
    color: '#777777',
    marginTop: 16,
  },

  sideRow: {
    flexDirection: 'row',
    gap: 12,
  },

  sideInput: {
    flex: 1,
    width: undefined,
    marginTop: 10,
  },

  createButton: {
    width: '100%',
    padding: 16,
    borderRadius: 10,
    backgroundColor: '#000000',
    alignItems: 'center',
    marginTop: 16,
},

  createButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
},
});
