import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { Card, createEmptyCard } from 'ts-fsrs';

import { isMemoryDue } from '@/utils/memory-scheduling';
import {
    getDirectionLabel,
    getSideNames,
    loadTopicSettings,
    saveTopicSettings,
    type LessonDirection,
    type TopicSettings,
} from '@/utils/topic-direction';

type Prompt = {
  id?: string;
  question: string;
  answer: string;
  acceptedAnswers?: string[];
  questionAcceptedAnswers?: string[];
  memoryState?: string;
  fsrsCard?: Card;
  reverseFsrsCard?: Card;
};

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
    question: prompt.question ?? '',
    answer: prompt.answer ?? '',
    id:
      prompt.id ??
      buildLegacyPromptId(index, prompt.question ?? '', prompt.answer ?? ''),
    acceptedAnswers: prompt.acceptedAnswers ?? [],
    memoryState: prompt.memoryState ?? 'seeded',
    fsrsCard: restoreFsrsCard(prompt.fsrsCard),
    ...(prompt.reverseFsrsCard && {
      reverseFsrsCard: restoreFsrsCard(prompt.reverseFsrsCard),
    }),
  };
}

function createLessonSessionId() {
  return `lesson-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function parseAlternatives(text: string) {
  return text
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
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
  const [settings, setSettings] = useState<TopicSettings>({ twoWay: false });
  const [draftSettings, setDraftSettings] = useState<TopicSettings>({
    twoWay: false,
  });

  const [acceptedAnswersText, setAcceptedAnswersText] = useState<string[]>(
    initialPrompts.map((prompt) =>
      (prompt.acceptedAnswers ?? []).join(', ')
    )
  );
  const [questionAcceptedText, setQuestionAcceptedText] = useState<string[]>(
    initialPrompts.map((prompt) =>
      (prompt.questionAcceptedAnswers ?? []).join(', ')
    )
  );

  const isEditingRef = useRef(false);

  useEffect(() => {
    isEditingRef.current = isEditing;
  }, [isEditing]);

  // Reload whenever this screen is shown, e.g. after quitting a lesson, so due
  // counts and the FSRS cards handed to the next lesson are never stale.
  useFocusEffect(
    useCallback(() => {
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

        if (isEditingRef.current) {
          return;
        }

        setSettings(await loadTopicSettings(topicKey));

        const savedItems = await AsyncStorage.getItem(
          `topic-items-${topicKey}`
        );

        if (savedItems) {
          const loadedPrompts: Prompt[] = JSON.parse(savedItems).map(
            (prompt: Partial<Prompt>, index: number) =>
              normalisePrompt(prompt, index)
          );

          setPrompts(loadedPrompts);
          setAcceptedAnswersText(
            loadedPrompts.map((prompt) =>
              (prompt.acceptedAnswers ?? []).join(', ')
            )
          );
          setQuestionAcceptedText(
            loadedPrompts.map((prompt) =>
              (prompt.questionAcceptedAnswers ?? []).join(', ')
            )
          );
        }
      }

      loadLearningState();
    }, [topicName])
  );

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

  function updateAlternativesText(
    side: 'answer' | 'question',
    index: number,
    value: string
  ) {
    const source =
      side === 'answer' ? acceptedAnswersText : questionAcceptedText;
    const updatedText = [...source];

    updatedText[index] = value;

    if (side === 'answer') {
      setAcceptedAnswersText(updatedText);
    } else {
      setQuestionAcceptedText(updatedText);
    }
  }

  function startEditing() {
    setDraftSettings(settings);
    setPromptsOpen(true);
    setIsEditing(true);
  }

  async function saveChanges() {
    const twoWay = draftSettings.twoWay;

    const updatedPrompts = prompts.map((prompt, index) => ({
      ...prompt,
      question: prompt.question.trim(),
      answer: prompt.answer.trim(),
      acceptedAnswers: parseAlternatives(acceptedAnswersText[index] ?? ''),
      questionAcceptedAnswers: twoWay
        ? parseAlternatives(questionAcceptedText[index] ?? '')
        : prompt.questionAcceptedAnswers,
      memoryState: prompt.memoryState ?? 'seeded',
      // Turning two-way on creates reverse cards (due now) where missing.
      // Turning it off keeps existing reverse cards and their history.
      reverseFsrsCard:
        prompt.reverseFsrsCard ?? (twoWay ? createEmptyCard() : undefined),
    }));

    setPrompts(updatedPrompts);

    await AsyncStorage.setItem(
      `topic-items-${topicName}`,
      JSON.stringify(updatedPrompts)
    );

    await saveTopicSettings(String(topicName), draftSettings);
    setSettings(draftSettings);

    setIsEditing(false);
  }

  function startLesson(direction: LessonDirection) {
    const lessonSessionId = createLessonSessionId();

    router.push({
      pathname: '/lesson',
      params: {
        topicName,
        items: JSON.stringify(prompts),
        lessonSessionId,
        direction,
        directionLabel: settings.twoWay
          ? getDirectionLabel(settings, direction)
          : '',
      },
    });
  }

  function countDue(direction: LessonDirection) {
    return prompts.filter((prompt) => {
      const card =
        direction === 'forward' ? prompt.fsrsCard : prompt.reverseFsrsCard;

      return card ? isMemoryDue(card.due) : false;
    }).length;
  }

  const visibleSettings = isEditing ? draftSettings : settings;
  const sides = getSideNames(visibleSettings);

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

        <View style={styles.promptsSection}>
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

          {isEditing && (
            <View style={styles.settingsPanel}>
              <Text style={styles.settingsLabel}>Test this topic</Text>

              <View style={styles.choiceRow}>
                <Pressable
                  style={[
                    styles.choice,
                    !draftSettings.twoWay && styles.choiceSelected,
                  ]}
                  onPress={() =>
                    setDraftSettings({ ...draftSettings, twoWay: false })
                  }
                >
                  <Text
                    style={[
                      styles.choiceText,
                      !draftSettings.twoWay && styles.choiceTextSelected,
                    ]}
                  >
                    One way
                  </Text>
                </Pressable>

                <Pressable
                  style={[
                    styles.choice,
                    draftSettings.twoWay && styles.choiceSelected,
                  ]}
                  onPress={() =>
                    setDraftSettings({ ...draftSettings, twoWay: true })
                  }
                >
                  <Text
                    style={[
                      styles.choiceText,
                      draftSettings.twoWay && styles.choiceTextSelected,
                    ]}
                  >
                    Both ways
                  </Text>
                </Pressable>
              </View>

              {draftSettings.twoWay && (
                <View style={styles.sideRow}>
                  <TextInput
                    style={[styles.inputCell, styles.sideInput]}
                    value={draftSettings.questionSideName ?? ''}
                    onChangeText={(value) =>
                      setDraftSettings({
                        ...draftSettings,
                        questionSideName: value,
                      })
                    }
                    placeholder="Question side name"
                  />
                  <TextInput
                    style={[styles.inputCell, styles.sideInput]}
                    value={draftSettings.answerSideName ?? ''}
                    onChangeText={(value) =>
                      setDraftSettings({
                        ...draftSettings,
                        answerSideName: value,
                      })
                    }
                    placeholder="Answer side name"
                  />
                </View>
              )}
            </View>
          )}

          {promptsOpen && (
            <View style={styles.promptListContainer}>
              <View style={styles.tableHeader}>
                <Text
                  style={[
                    styles.headerCell,
                    styles.questionColumn,
                  ]}
                >
                  {sides.question}
                </Text>

                <Text
                  style={[
                    styles.headerCell,
                    styles.answerColumn,
                  ]}
                >
                  {sides.answer}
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

                        {draftSettings.twoWay && (
                          <TextInput
                            style={[
                              styles.inputCell,
                              styles.acceptedAnswersInput,
                            ]}
                            value={questionAcceptedText[index] ?? ''}
                            onChangeText={(value) =>
                              updateAlternativesText('question', index, value)
                            }
                            placeholder="Also accept..."
                            autoCorrect={false}
                            autoCapitalize="none"
                          />
                        )}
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
                            updateAlternativesText('answer', index, value)
                          }
                          placeholder="Also accept..."
                          autoCorrect={false}
                          autoCapitalize="none"
                        />
                      </View>
                    </>
                  ) : (
                    <>
                      <View style={styles.questionColumn}>
                        <Text style={styles.cell}>
                          {index + 1}. {prompt.question}
                        </Text>

                        {settings.twoWay &&
                          (prompt.questionAcceptedAnswers?.length ?? 0) > 0 && (
                            <Text style={styles.acceptedAnswers}>
                              Also accept:{' '}
                              {prompt.questionAcceptedAnswers?.join(', ')}
                            </Text>
                          )}
                      </View>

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

        {settings.twoWay ? (
          (['forward', 'reverse'] as const).map((direction) => (
            <View key={direction} style={styles.directionSection}>
              <Text style={styles.directionTitle}>
                {getDirectionLabel(settings, direction)}
              </Text>
              <Text style={styles.directionDue}>
                {countDue(direction)} due
              </Text>

              <Pressable
                style={[
                  styles.startButton,
                  isEditing && styles.startButtonDisabled,
                ]}
                disabled={isEditing}
                onPress={() => startLesson(direction)}
              >
                <Text style={styles.startButtonText}>Start Full Lesson</Text>
              </Pressable>
            </View>
          ))
        ) : (
          <Pressable
            style={[styles.startButton, isEditing && styles.startButtonDisabled]}
            disabled={isEditing}
            onPress={() => startLesson('forward')}
          >
            <Text style={styles.startButtonText}>Start Full Lesson</Text>
          </Pressable>
        )}

        <View style={styles.bottomSpacing} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({

  settingsPanel: {
    paddingBottom: 12,
  },

  settingsLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },

  choiceRow: {
    flexDirection: 'row',
    gap: 10,
  },

  choice: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
  },

  choiceSelected: {
    backgroundColor: '#000000',
    borderColor: '#000000',
  },

  choiceText: {
    fontSize: 15,
    fontWeight: '500',
  },

  choiceTextSelected: {
    color: '#FFFFFF',
  },

  sideRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
  },

  sideInput: {
    flex: 1,
    width: undefined,
  },

  directionSection: {
    marginBottom: 20,
  },

  directionTitle: {
    fontSize: 18,
    fontWeight: '700',
  },

  directionDue: {
    fontSize: 14,
    color: '#666666',
    marginTop: 3,
    marginBottom: 10,
  },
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

  promptsSection: {
    borderTopWidth: 1,
    borderTopColor: '#E5E5E5',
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
});