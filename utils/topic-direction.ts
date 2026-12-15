import AsyncStorage from '@react-native-async-storage/async-storage';

// Two-way topics (Decisions 068–073).
//
// 'forward' tests question → answer and uses a prompt's existing fsrsCard.
// 'reverse' tests answer → question and uses its separate reverseFsrsCard.

export type LessonDirection = 'forward' | 'reverse';

// Shown wherever learners can label the two sides of a two-way topic.
// Deliberately mixes language and non-language examples.
export const LABEL_EXAMPLES =
  'For example: French and English, Country and Capital, or Element and Symbol.';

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

// e.g. "See French, type English", falling back to
// "See the question, type the answer".
export function getDirectionDescription(
  settings: TopicSettings,
  direction: LessonDirection
) {
  const question = settings.questionSideName?.trim() || 'the question';
  const answer = settings.answerSideName?.trim() || 'the answer';

  return direction === 'forward'
    ? `See ${question}, type ${answer}`
    : `See ${answer}, type ${question}`;
}

export function parseDirection(value: unknown): LessonDirection {
  return value === 'reverse' ? 'reverse' : 'forward';
}
