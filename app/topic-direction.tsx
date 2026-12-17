import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { HomeButton } from '@/components/home-button';
import {
  LABEL_EXAMPLES,
  getDirectionLabel,
  saveTopicSettings,
  type TopicSettings,
} from '@/utils/topic-direction';

// Page 2 of topic creation: test in one or both directions (Decisions 068, 070).
export default function TopicDirectionScreen() {
  const { topicName } = useLocalSearchParams();
  const router = useRouter();

  const [twoWay, setTwoWay] = useState<boolean | null>(null);
  const [questionSideName, setQuestionSideName] = useState('');
  const [answerSideName, setAnswerSideName] = useState('');
  const [showLabels, setShowLabels] = useState(false);

  const settings: TopicSettings = {
    twoWay: twoWay === true,
    questionSideName,
    answerSideName,
  };

  async function continueToPrompts() {
    if (twoWay === null) {
      return;
    }

    await saveTopicSettings(String(topicName), settings);

    router.push({
      pathname: '/add-content',
      params: { topicName },
    });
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

        <Text style={styles.title}>Test in both directions?</Text>

        <Text style={styles.body}>
          For example, in a French vocabulary topic, Saffy could test you
          both ways:
        </Text>

        <View style={styles.example}>
          <Text style={styles.exampleLine}>
            un magasin → <Text style={styles.exampleAnswer}>a shop</Text>
          </Text>
          <Text style={styles.exampleLine}>
            a shop → <Text style={styles.exampleAnswer}>un magasin</Text>
          </Text>
        </View>

        <View style={styles.choiceRow}>
          <Pressable
            style={[styles.choice, twoWay === true && styles.choiceSelected]}
            onPress={() => setTwoWay(true)}
          >
            <Text
              style={[
                styles.choiceText,
                twoWay === true && styles.choiceTextSelected,
              ]}
            >
              Yes
            </Text>
          </Pressable>

          <Pressable
            style={[styles.choice, twoWay === false && styles.choiceSelected]}
            onPress={() => setTwoWay(false)}
          >
            <Text
              style={[
                styles.choiceText,
                twoWay === false && styles.choiceTextSelected,
              ]}
            >
              No
            </Text>
          </Pressable>
        </View>

        {twoWay === true && (
          <View style={styles.namesSection}>
            <Text style={styles.namesTitle}>
              Would you like to label your questions and answers?
            </Text>
            <Text style={styles.namesHint}>{LABEL_EXAMPLES}</Text>

            {!showLabels ? (
              <Pressable onPress={() => setShowLabels(true)} hitSlop={8}>
                <Text style={styles.addLabelsLink}>+ Add labels</Text>
              </Pressable>
            ) : (
              <>
                <Text style={styles.label}>Label 1</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. French"
                  value={questionSideName}
                  onChangeText={setQuestionSideName}
                />

                <Text style={styles.label}>Label 2</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. English"
                  value={answerSideName}
                  onChangeText={setAnswerSideName}
                />
              </>
            )}

            {/* Shows Question → Answer until labels are typed, then updates. */}
            <Text style={styles.previewTitle}>You&apos;ll be tested:</Text>
            <Text style={styles.previewLine}>
              {getDirectionLabel(settings, 'forward')}
            </Text>
            <Text style={styles.previewLine}>
              {getDirectionLabel(settings, 'reverse')}
            </Text>
          </View>
        )}

        <Pressable
          style={[
            styles.continueButton,
            twoWay === null && styles.continueButtonDisabled,
          ]}
          disabled={twoWay === null}
          onPress={continueToPrompts}
        >
          <Text style={styles.continueButtonText}>Continue</Text>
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
    paddingBottom: 60,
  },

  backButton: {
    fontSize: 16,
    marginTop: 40,
    marginBottom: 30,
  },

  topicName: {
    fontSize: 15,
    color: '#777777',
    marginBottom: 6,
  },

  title: {
    fontSize: 28,
    fontWeight: '600',
    marginBottom: 12,
  },

  body: {
    fontSize: 16,
    color: '#333333',
    lineHeight: 22,
  },

  example: {
    marginTop: 14,
    marginBottom: 24,
    padding: 16,
    borderRadius: 10,
    backgroundColor: '#F4F4F4',
  },

  exampleLine: {
    fontSize: 17,
    fontWeight: '500',
    paddingVertical: 4,
  },

  exampleAnswer: {
    color: '#1E8E3E',
    fontWeight: '600',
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
    paddingVertical: 16,
    alignItems: 'center',
  },

  choiceSelected: {
    backgroundColor: '#000000',
    borderColor: '#000000',
  },

  choiceText: {
    fontSize: 17,
    fontWeight: '600',
  },

  choiceTextSelected: {
    color: '#FFFFFF',
  },

  namesSection: {
    marginTop: 28,
  },

  namesTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },

  namesHint: {
    fontSize: 14,
    color: '#666666',
    lineHeight: 20,
    marginBottom: 14,
  },

  addLabelsLink: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1E8E3E',
  },

  label: {
    fontSize: 15,
    fontWeight: '500',
    marginBottom: 6,
  },

  input: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
    marginBottom: 14,
  },

  previewTitle: {
    fontSize: 15,
    color: '#666666',
    marginTop: 20,
    marginBottom: 4,
  },

  previewLine: {
    fontSize: 16,
    fontWeight: '600',
    paddingVertical: 2,
  },

  continueButton: {
    width: '100%',
    padding: 16,
    borderRadius: 10,
    backgroundColor: '#000000',
    alignItems: 'center',
    marginTop: 28,
  },

  continueButtonDisabled: {
    backgroundColor: '#CCCCCC',
  },

  continueButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
