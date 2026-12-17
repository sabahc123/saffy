import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  useLocalSearchParams,
  usePreventRemove,
  useRouter,
} from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { AlternativesInput } from '@/components/also-accept-field';
import { HomeButton } from '@/components/home-button';
import {
  loadTopicSettings,
  type TopicSettings,
} from '@/utils/topic-direction';

// Edit alternative correct answers for every prompt in a topic, in one place,
// so Lesson Preview's Edit mode stays uncluttered.

type StoredPrompt = {
  question: string;
  answer: string;
  acceptedAnswers?: string[];
  questionAcceptedAnswers?: string[];
  [key: string]: unknown;
};

function parseAlternatives(text: string) {
  return text
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

export default function AlternativeAnswersScreen() {
  const { topicName } = useLocalSearchParams();
  const router = useRouter();

  const [prompts, setPrompts] = useState<StoredPrompt[]>([]);
  const [settings, setSettings] = useState<TopicSettings>({ twoWay: false });
  const [answerText, setAnswerText] = useState<string[]>([]);
  const [questionText, setQuestionText] = useState<string[]>([]);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Warn before leaving (Back, swipe back or Home) with unsaved changes.
  const disablePrevention = usePreventRemove(
    hasUnsavedChanges,
    ({ repeat }) => {
      Alert.alert(
        'Discard changes?',
        'Your changes haven’t been saved.',
        [
          { text: 'Keep Editing', style: 'cancel' },
          {
            text: 'Discard',
            style: 'destructive',
            onPress: () => {
              setHasUnsavedChanges(false);
              repeat();
            },
          },
        ]
      );
    }
  );

  const storageKey = `topic-items-${topicName}`;

  useEffect(() => {
    async function load() {
      setSettings(await loadTopicSettings(String(topicName)));

      const saved = await AsyncStorage.getItem(storageKey);
      const loaded: StoredPrompt[] = saved ? JSON.parse(saved) : [];

      setPrompts(loaded);
      setAnswerText(
        loaded.map((prompt) => (prompt.acceptedAnswers ?? []).join(', '))
      );
      setQuestionText(
        loaded.map((prompt) =>
          (prompt.questionAcceptedAnswers ?? []).join(', ')
        )
      );
      setHasLoaded(true);
    }

    load();
  }, [topicName, storageKey]);

  function updateText(
    side: 'answer' | 'question',
    index: number,
    value: string
  ) {
    const setter = side === 'answer' ? setAnswerText : setQuestionText;

    setHasUnsavedChanges(true);

    setter((current) => {
      const updated = [...current];
      updated[index] = value;
      return updated;
    });
  }

  async function save() {
    // Re-read so nothing else stored on the prompts (e.g. FSRS cards) is lost.
    const saved = await AsyncStorage.getItem(storageKey);
    const latest: StoredPrompt[] = saved ? JSON.parse(saved) : prompts;

    const updated = latest.map((prompt, index) => ({
      ...prompt,
      acceptedAnswers: parseAlternatives(answerText[index] ?? ''),
      ...(settings.twoWay && {
        questionAcceptedAnswers: parseAlternatives(questionText[index] ?? ''),
      }),
    }));

    await AsyncStorage.setItem(storageKey, JSON.stringify(updated));

    setHasUnsavedChanges(false);
    disablePrevention();
    router.back();
  }

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
        automaticallyAdjustKeyboardInsets
      >
        <Pressable onPress={() => router.back()}>
          <Text style={styles.backButton}>← Back</Text>
        </Pressable>

        <Text style={styles.topicName}>{topicName}</Text>
        <Text style={styles.title}>Also accept</Text>

        <Text style={styles.intro}>
          Add other answers Saffy should mark as correct. Separate each one
          with a comma.
        </Text>

        {hasLoaded &&
          prompts.map((prompt, index) => (
            <View key={index} style={styles.promptCard}>
              <Text style={styles.promptTitle}>
                {index + 1}. {prompt.question} → {prompt.answer}
              </Text>

              <Text style={styles.fieldLabel}>
                Instead of “{prompt.answer}”
              </Text>
              <AlternativesInput
                value={answerText[index] ?? ''}
                onChangeText={(value) => updateText('answer', index, value)}
                showHint={false}
              />

              {settings.twoWay && (
                <>
                  <Text style={styles.fieldLabel}>
                    Instead of “{prompt.question}”
                  </Text>
                  <AlternativesInput
                    value={questionText[index] ?? ''}
                    onChangeText={(value) =>
                      updateText('question', index, value)
                    }
                    showHint={false}
                  />
                </>
              )}
            </View>
          ))}

        <Pressable style={styles.saveButton} onPress={save}>
          <Text style={styles.saveButtonText}>Save</Text>
        </Pressable>
      </ScrollView>
      <HomeButton />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },

  scroll: {
    flex: 1,
  },

  content: {
    padding: 24,
    paddingBottom: 80,
  },

  backButton: {
    fontSize: 16,
    marginTop: 40,
    marginBottom: 24,
  },

  topicName: {
    fontSize: 15,
    color: '#777777',
    marginBottom: 6,
  },

  title: {
    fontSize: 26,
    fontWeight: '600',
    marginBottom: 10,
  },

  intro: {
    fontSize: 15,
    color: '#555555',
    lineHeight: 21,
    marginBottom: 20,
  },

  promptCard: {
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: '#EEEEEE',
  },

  promptTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },

  fieldLabel: {
    fontSize: 13,
    color: '#666666',
    marginTop: 8,
  },

  saveButton: {
    width: '100%',
    padding: 16,
    borderRadius: 10,
    backgroundColor: '#000000',
    alignItems: 'center',
    marginTop: 20,
  },

  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
