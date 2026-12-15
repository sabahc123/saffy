import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

const GREEN = '#1E8E3E';

function parseAlternatives(value: string) {
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

// Green comma-separated input with each alternative shown as a tag.
export function AlternativesInput({
  value,
  onChangeText,
  compact = false,
  showHint = true,
}: {
  value: string;
  onChangeText: (value: string) => void;
  compact?: boolean;
  showHint?: boolean;
}) {
  const alternatives = parseAlternatives(value);

  return (
    <>
      <TextInput
        style={[styles.input, compact && styles.inputCompact]}
        value={value}
        onChangeText={onChangeText}
        placeholder="e.g. shop, store"
        autoCorrect={false}
        autoCapitalize="none"
      />

      {showHint && (
        <Text style={[styles.hint, compact && styles.hintCompact]}>
          Other answers Saffy should mark as correct. Separate each one with
          a comma.
        </Text>
      )}

      {alternatives.length > 0 && (
        <View style={styles.tags}>
          {alternatives.map((alternative, index) => (
            <View key={`${alternative}-${index}`} style={styles.tag}>
              <Text style={[styles.tagText, compact && styles.tagTextCompact]}>
                {alternative}
              </Text>
            </View>
          ))}
        </View>
      )}
    </>
  );
}

// Collapsed "+ Also accept" link that reveals the alternatives input
// (Decision 075).
export function AlsoAcceptField({
  value,
  onChangeText,
  compact = false,
}: {
  value: string;
  onChangeText: (value: string) => void;
  compact?: boolean;
}) {
  const [open, setOpen] = useState(false);

  const alternatives = parseAlternatives(value);

  const linkText = open
    ? '− Also accept'
    : alternatives.length > 0
      ? `Also accept (${alternatives.length})`
      : '+ Also accept';

  return (
    <View style={compact ? styles.containerCompact : styles.container}>
      <Pressable onPress={() => setOpen(!open)} hitSlop={8}>
        <Text style={[styles.link, compact && styles.linkCompact]}>
          {linkText}
        </Text>
      </Pressable>

      {open && (
        <AlternativesInput
          value={value}
          onChangeText={onChangeText}
          compact={compact}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: -8,
    marginBottom: 16,
  },

  containerCompact: {
    marginTop: 6,
  },

  link: {
    fontSize: 14,
    color: GREEN,
    fontWeight: '600',
  },

  linkCompact: {
    fontSize: 12,
  },

  input: {
    width: '100%',
    borderWidth: 1.5,
    borderColor: GREEN,
    borderRadius: 10,
    padding: 12,
    fontSize: 15,
    marginTop: 8,
  },

  inputCompact: {
    borderRadius: 6,
    padding: 8,
    fontSize: 14,
    marginTop: 6,
  },

  hint: {
    fontSize: 13,
    color: '#666666',
    marginTop: 6,
  },

  hintCompact: {
    fontSize: 11,
  },

  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 8,
  },

  tag: {
    borderWidth: 1,
    borderColor: GREEN,
    backgroundColor: '#E8F5EC',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },

  tagText: {
    fontSize: 13,
    color: GREEN,
  },

  tagTextCompact: {
    fontSize: 11,
  },
});
