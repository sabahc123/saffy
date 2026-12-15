import { useRouter } from 'expo-router';
import { Alert, Pressable, StyleSheet, Text } from 'react-native';

import { IconSymbol } from '@/components/ui/icon-symbol';

// Always-visible Home button, pinned to the top-right of a screen.
// Pass `confirm` to ask before leaving (e.g. part-way through creating a topic).
export function HomeButton({
  confirm,
}: {
  confirm?: { title: string; message: string };
}) {
  const router = useRouter();

  function goHome() {
    router.dismissTo('/');
  }

  function onPress() {
    if (!confirm) {
      goHome();
      return;
    }

    Alert.alert(confirm.title, confirm.message, [
      { text: 'Stay', style: 'cancel' },
      { text: 'Go Home', onPress: goHome },
    ]);
  }

  return (
    <Pressable style={styles.button} onPress={onPress} hitSlop={10}>
      <IconSymbol name="house.fill" size={18} color="#000000" />
      <Text style={styles.text}>Home</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    position: 'absolute',
    top: 52,
    right: 20,
    zIndex: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: '#F1F1F1',
  },

  text: {
    fontSize: 15,
    fontWeight: '500',
  },
});
