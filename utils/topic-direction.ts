import AsyncStorage from '@react-native-async-storage/async-storage';

// Two-way topics (Decisions 068–073).
//
// 'forward' tests question → answer and uses a prompt's existing fsrsCard.
// 'reverse' tests answer → question and uses its separate reverseFsrsCard.

export type LessonDirection = 'forward' | 'reverse';

export type TopicSettings = {
  twoWay: boolean;
  questionSideName?: string;
  answerSideName?: string;
};

const DEFAULT_SETTINGS: TopicSettings = { twoWay: false };

function settingsKey(topicName: string) {
  return `topic-settings-${topicName}`;
}

// Topics created before two-way existed have no settings: they are one-way.
export async function loadTopicSettings(
  topicName: string
): Promise<TopicSettings> {
  const saved = await AsyncStorage.getItem(settingsKey(topicName));

  if (!saved) {
    return DEFAULT_SETTINGS;
  }

  return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
}

export async function saveTopicSettings(
  topicName: string,
  settings: TopicSettings
) {
  await AsyncStorage.setItem(
    settingsKey(topicName),
    JSON.stringify({
      twoWay: settings.twoWay,
      questionSideName: settings.questionSideName?.trim() || undefined,
      answerSideName: settings.answerSideName?.trim() || undefined,
    })
  );
}

export function getSideNames(settings: TopicSettings) {
  return {
    question: settings.questionSideName?.trim() || 'Question',
    answer: settings.answerSideName?.trim() || 'Answer',
  };
}

// e.g. "French → English", falling back to "Question → Answer".
export function getDirectionLabel(
  settings: TopicSettings,
  direction: LessonDirection
) {
  const sides = getSideNames(settings);

  return direction === 'forward'
    ? `${sides.question} → ${sides.answer}`
    : `${sides.answer} → ${sides.question}`;
}

export function parseDirection(value: unknown): LessonDirection {
  return value === 'reverse' ? 'reverse' : 'forward';
}
