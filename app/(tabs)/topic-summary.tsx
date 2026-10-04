import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { Card, createEmptyCard } from 'ts-fsrs';

type MemoryState = 'seeded' | 'depositing' | 'banked';

type Prompt = {
  id?: string;
  question: string;
  answer: string;
  acceptedAnswers?: string[];
  memoryState?: MemoryState;
  fsrsCard?: Card;
};

const memoryStateOrder: MemoryState[] = [
  'seeded',
  'depositing',
  'banked',
];

function restoreFsrsCard(card?: Partial<Card>): Card {
  if (!card) {
    return createEmptyCard();
  }

  return {
    ...createEmptyCard(),
    ...card,
    due: card.due ? new Date(card.due) : new Date(),
    last_review: card.last_review
      ? new Date(card.last_review)
      : undefined,
  };
}

function buildLegacyPromptId(index: number, question: string, answer: string) {
  const safeQuestion = question.trim().toLowerCase().replace(/\s+/g, '-');
  const safeAnswer = answer.trim().toLowerCase().replace(/\s+/g, '-');

  return `legacy-${index}-${safeQuestion || 'question'}-${safeAnswer || 'answer'}`;
}

function normalisePrompt(prompt: Partial<Prompt>, index: number): Prompt {
  return {
    ...prompt,
    id:
      prompt.id ??
      buildLegacyPromptId(index, prompt.question ?? '', prompt.answer ?? ''),
    acceptedAnswers: prompt.acceptedAnswers ?? [],
    memoryState: prompt.memoryState ?? 'seeded',
    fsrsCard: restoreFsrsCard(prompt.fsrsCard),
  };
}

function formatMemoryState(state?: MemoryState) {
  if (!state) {
    return 'Seeded';
  }

  return state.charAt(0).toUpperCase() + state.slice(1);
}

export default function TopicSummaryScreen() {
  const { topicName, items } = useLocalSearchParams();
  const router = useRouter();

  const parsedPrompts: Partial<Prompt>[] = items
    ? JSON.parse(items as string)
    : [];

  const initialPrompts: Prompt[] = parsedPrompts.map((prompt, index) =>
    normalisePrompt(prompt, index)
  );

  const [prompts, setPrompts] = useState<Prompt[]>(initialPrompts);
  const [isEditing, setIsEditing] = useState(false);
  const [promptsOpen, setPromptsOpen] = useState(false);
  const [lastCompletedAt, setLastCompletedAt] = useState<string | null>(null);
  const [hasCompletedLesson, setHasCompletedLesson] = useState(false);
  const [statePanels, setStatePanels] = useState<Record<MemoryState, boolean>>({
    seeded: false,
    depositing: false,
    banked: false,
  });

  const [acceptedAnswersText, setAcceptedAnswersText] = useState<string[]>(
    initialPrompts.map((prompt) =>
      (prompt.acceptedAnswers ?? []).join(', ')
    )
  );

  useEffect(() => {
    async function loadLearningState() {
      if (!topicName) {
        return;
      }

      const topicKey = String(topicName);
      const savedCompletedAt = await AsyncStorage.getItem(
        `topic-last-completed-${topicKey}`
      );

      setLastCompletedAt(savedCompletedAt);
      setHasCompletedLesson(Boolean(savedCompletedAt));
    }

    loadLearningState();
  }, [topicName]);

  function formatLessonTime(timestamp: string | null) {
    if (!timestamp) {
      return '';
    }

    const date = new Date(timestamp);
    const now = new Date();

    const sameDay =
      date.getDate() === now.getDate() &&
      date.getMonth() === now.getMonth() &&
      date.getFullYear() === now.getFullYear();

    const time = date.toLocaleTimeString('en-GB', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });

    if (sameDay) {
      return `Today, ${time}`;
    }

    const dateText = date.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });

    return `${dateText}, ${time}`;
  }

  function updatePrompt(
    index: number,
    field: 'question' | 'answer',
    value: string
  ) {
    const updatedPrompts = [...prompts];

    updatedPrompts[index] = {
      ...updatedPrompts[index],
      [field]: value,
    };

    setPrompts(updatedPrompts);
  }

  function updateAcceptedAnswersText(
    index: number,
    value: string
  ) {
    const updatedText = [...acceptedAnswersText];

    updatedText[index] = value;

    setAcceptedAnswersText(updatedText);
  }

  function startEditing() {
    setPromptsOpen(true);
    setIsEditing(true);
  }

  async function saveChanges() {
    const updatedPrompts = prompts.map((prompt, index) => ({
      ...prompt,
      question: prompt.question.trim(),
      answer: prompt.answer.trim(),
      acceptedAnswers: (acceptedAnswersText[index] ?? '')
        .split(',')
        .map((answer) => answer.trim())
        .filter(Boolean),
      memoryState: prompt.memoryState ?? 'seeded',
    }));

    setPrompts(updatedPrompts);

    await AsyncStorage.setItem(
      `topic-items-${topicName}`,
      JSON.stringify(updatedPrompts)
    );

    setIsEditing(false);
  }

  const stateCounts = memoryStateOrder.reduce(
    (counts, state) => {
      counts[state] = prompts.filter(
        (prompt) => (prompt.memoryState ?? 'seeded') === state
      ).length;
      return counts;
    },
    {
      seeded: 0,
      depositing: 0,
      banked: 0,
    } as Record<MemoryState, number>
  );

  function toggleStatePanel(state: MemoryState) {
    setStatePanels((current) => ({
      ...current,
      [state]: !current[state],
    }));
  }

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.mainScroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.title}>Lesson Preview</Text>

        <Text style={styles.topicName}>{topicName}</Text>

        <Text style={styles.count}>{prompts.length} prompts</Text>

        {hasCompletedLesson && (
          <Text style={styles.lastLesson}>
            Last lesson: {formatLessonTime(lastCompletedAt)}
          </Text>
        )}

        <View style={styles.stateSummary}>
          {memoryStateOrder.map((state) => (
            <View key={state} style={styles.stateCard}>
              <Text style={styles.stateNumber}>{stateCounts[state]}</Text>
              <Text style={styles.stateLabel}>
                {formatMemoryState(state)}
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.promptsSection}>
          {memoryStateOrder.map((state) => {
            const statePrompts = prompts.filter(
              (prompt) => (prompt.memoryState ?? 'seeded') === state
            );

            return (
              <View key={state} style={styles.stateSection}>
                <Pressable
                  style={styles.promptsHeader}
                  onPress={() => toggleStatePanel(state)}
                >
                  <View>
                    <Text style={styles.promptsTitle}>
                      {formatMemoryState(state)}
                    </Text>

                    <Text style={styles.promptsCount}>
                      {statePrompts.length} prompts
                    </Text>
                  </View>

                  <Text style={styles.chevron}>
                    {statePanels[state] ? '⌃' : '⌄'}
                  </Text>
                </Pressable>

                {statePanels[state] && (
                  <View style={styles.promptListContainer}>
                    {statePrompts.length === 0 ? (
                      <Text style={styles.emptyState}>
                        No prompts in this state.
                      </Text>
                    ) : (
                      statePrompts.map((prompt, index) => (
                        <View key={`${state}-${index}`} style={styles.statePromptRow}>
                          <Text style={styles.promptRowText}>
                            {index + 1}. {prompt.question}
                          </Text>
                          <Text style={styles.promptAnswerText}>
                            {prompt.answer}
                          </Text>
                        </View>
                      ))
                    )}
                  </View>
                )}
              </View>
            );
          })}

          <Pressable
            style={styles.promptsHeader}
            onPress={() => {
              if (!isEditing) {
                setPromptsOpen(!promptsOpen);
              }
            }}
          >
            <View>
              <Text style={styles.promptsTitle}>All prompts</Text>
              <Text style={styles.promptsCount}>
                {prompts.length} prompts
              </Text>
            </View>

            <Text style={styles.chevron}>
              {promptsOpen ? '⌃' : '⌄'}
            </Text>
          </Pressable>

          {promptsOpen && (
            <View style={styles.promptListContainer}>
              <View style={styles.tableHeader}>
                <Text
                  style={[
                    styles.headerCell,
                    styles.questionColumn,
                  ]}
                >
                  Question
                </Text>

                <Text
                  style={[
                    styles.headerCell,
                    styles.answerColumn,
                  ]}
                >
                  Answer
                </Text>
              </View>

              {prompts.map((prompt, index) => (
                <View key={index} style={styles.tableRow}>
                  {isEditing ? (
                    <>
                      <View style={styles.questionColumn}>
                        <TextInput
                          style={styles.inputCell}
                          value={prompt.question}
                          onChangeText={(value) =>
                            updatePrompt(index, 'question', value)
                          }
                          autoCorrect={false}
                          autoCapitalize="none"
                        />
                      </View>

                      <View style={styles.answerColumn}>
                        <TextInput
                          style={styles.inputCell}
                          value={prompt.answer}
                          onChangeText={(value) =>
                            updatePrompt(index, 'answer', value)
                          }
                          autoCorrect={false}
                          autoCapitalize="none"
                        />

                        <TextInput
                          style={[
                            styles.inputCell,
                            styles.acceptedAnswersInput,
                          ]}
                          value={acceptedAnswersText[index] ?? ''}
                          onChangeText={(value) =>
                            updateAcceptedAnswersText(index, value)
                          }
                          placeholder="Also accept..."
                          autoCorrect={false}
                          autoCapitalize="none"
                        />
                      </View>
                    </>
                  ) : (
                    <>
                      <Text
                        style={[
                          styles.cell,
                          styles.questionColumn,
                        ]}
                      >
                        {index + 1}. {prompt.question}
                      </Text>

                      <View style={styles.answerColumn}>
                        <Text style={styles.cell}>{prompt.answer}</Text>

                        {prompt.acceptedAnswers &&
                          prompt.acceptedAnswers.length > 0 && (
                            <Text style={styles.acceptedAnswers}>
                              Also accept: {prompt.acceptedAnswers.join(', ')}
                            </Text>
                          )}
                      </View>
                    </>
                  )}
                </View>
              ))}
            </View>
          )}

          <Pressable
            style={styles.editButton}
            onPress={isEditing ? saveChanges : startEditing}
          >
            <Text style={styles.editButtonText}>
              {isEditing ? 'Save Changes' : 'Edit'}
            </Text>
          </Pressable>
        </View>

        <Pressable
          style={[styles.startButton, isEditing && styles.startButtonDisabled]}
          disabled={isEditing}
          onPress={() =>
            router.push({
              pathname: '/lesson',
              params: {
                topicName,
                items: JSON.stringify(prompts),
              },
            })
          }
        >
          <Text style={styles.startButtonText}>Start Full Lesson</Text>
        </Pressable>

        <View style={styles.bottomSpacing} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },

  mainScroll: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 70,
  },

  title: {
    fontSize: 28,
    fontWeight: '600',
    marginBottom: 8,
  },

  topicName: {
    fontSize: 20,
    fontWeight: '500',
    marginBottom: 6,
  },

  count: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 8,
  },

  lastLesson: {
    fontSize: 13,
    color: '#777777',
    marginBottom: 18,
  },

  learningSummary: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 22,
  },

  pileCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 10,
  },

  pileNumber: {
    fontSize: 24,
    fontWeight: '600',
  },

  pileLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 3,
  },

  pileHint: {
    fontSize: 11,
    color: '#888888',
    marginTop: 4,
  },

  stateSummary: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 18,
  },

  stateCard: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
  },

  stateNumber: {
    fontSize: 24,
    fontWeight: '600',
  },

  stateLabel: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 4,
  },

  promptsSection: {
    borderTopWidth: 1,
    borderTopColor: '#E5E5E5',
  },

  stateSection: {
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },

  promptsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
  },

  promptsTitle: {
    fontSize: 18,
    fontWeight: '700',
  },

  promptsCount: {
    fontSize: 13,
    color: '#777777',
    marginTop: 3,
  },

  chevron: {
    fontSize: 22,
    color: '#666666',
  },

  promptListContainer: {
    paddingBottom: 8,
    paddingTop: 8,
  },

  statePromptRow: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
  },

  promptRowText: {
    fontSize: 15,
    fontWeight: '600',
  },

  promptAnswerText: {
    fontSize: 14,
    color: '#666666',
    marginTop: 4,
  },

  emptyState: {
    fontSize: 14,
    color: '#999999',
    paddingVertical: 8,
  },

  tableHeader: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#D8D8D8',
    paddingBottom: 8,
  },

  headerCell: {
    fontSize: 14,
    fontWeight: '700',
  },

  tableRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
    paddingVertical: 10,
  },

  cell: {
    fontSize: 15,
  },

  inputCell: {
    width: '100%',
    fontSize: 15,
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 6,
    padding: 8,
  },

  acceptedAnswersInput: {
    marginTop: 6,
  },

  acceptedAnswers: {
    fontSize: 12,
    color: '#777777',
    marginTop: 4,
  },

  questionColumn: {
    flex: 1,
    paddingRight: 12,
  },

  answerColumn: {
    flex: 1,
  },

  editButton: {
    alignSelf: 'flex-start',
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 8,
    backgroundColor: '#E5E5E5',
    marginTop: 8,
    marginBottom: 20,
  },

  editButtonText: {
    fontSize: 16,
    fontWeight: '500',
  },

  startButton: {
    width: '100%',
    padding: 16,
    borderRadius: 10,
    backgroundColor: '#000000',
    alignItems: 'center',
  },

  startButtonDisabled: {
    backgroundColor: '#CCCCCC',
  },

  startButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },

  bottomSpacing: {
    height: 100,
  },

  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
    justifyContent: 'center',
    padding: 24,
  },

  modalCard: {
    maxHeight: '70%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 22,
  },

  modalTitle: {
    fontSize: 24,
    fontWeight: '700',
  },

  modalTimestamp: {
    fontSize: 13,
    color: '#777777',
    marginTop: 5,
    marginBottom: 16,
  },

  modalList: {
    marginBottom: 18,
  },

  modalPromptRow: {
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
  },

  modalPrompt: {
    fontSize: 15,
  },

  emptyPile: {
    fontSize: 14,
    color: '#999999',
    paddingVertical: 12,
  },

  modalStartButton: {
    width: '100%',
    padding: 15,
    borderRadius: 10,
    backgroundColor: '#000000',
    alignItems: 'center',
  },

  modalStartButtonDisabled: {
    backgroundColor: '#CCCCCC',
  },

  modalStartButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },

  modalCloseButton: {
    alignItems: 'center',
    paddingTop: 14,
  },

  modalCloseText: {
    fontSize: 15,
    color: '#666666',
  },
});