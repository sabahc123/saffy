import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { HomeButton } from '@/components/home-button';

// Page 1 of topic creation: the topic's name.

// A name is taken if a finished topic (one listed on Home) uses it, ignoring
// case. Topic names are storage keys, so duplicates would merge two topics.
// An unfinished topic with the same name is not blocked: Add Prompts loads its
// saved prompts, so the learner carries on where they left off.
async function isTopicNameTaken(name: string) {
  const wanted = name.trim().toLowerCase();

  const savedTopics = await AsyncStorage.getItem('saved-topics');
  const listedNames: string[] = savedTopics
    ? JSON.parse(savedTopics).map((topic: string | { name: string }) =>
        typeof topic === 'string' ? topic : topic.name
      )
    : [];

  return listedNames.some(
    (existing) => existing.trim().toLowerCase() === wanted
  );
}

export default function CreateTopicScreen() {
  const router = useRouter();
  const [topicName, setTopicName] = useState('');
  const [error, setError] = useState('');

  const trimmedName = topicName.trim();

  async function start() {
    if (!trimmedName) {
      return;
    }

    if (await isTopicNameTaken(trimmedName)) {
      setError(`You already have a topic called "${trimmedName}".`);
      return;
    }

    router.push({
      pathname: '/topic-direction',
      params: { topicName: trimmedName },
    });
  }

  return (
    <View style={styles.screen}>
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
        onChangeText={(value) => {
          setTopicName(value);
          setError('');
        }}
        onSubmitEditing={start}
        returnKeyType="next"
      />

      {error !== '' && <Text style={styles.error}>{error}</Text>}

      <Pressable
        style={[styles.createButton, !trimmedName && styles.buttonDisabled]}
        disabled={!trimmedName}
        onPress={start}
      >
        <Text style={styles.createButtonText}>Start</Text>
      </Pressable>
    </View>
    <HomeButton />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },

  container: {
    flex: 1,
    padding: 24,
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

  error: {
    fontSize: 14,
    color: '#C0392B',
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

  buttonDisabled: {
    backgroundColor: '#CCCCCC',
  },

  createButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
},
});
