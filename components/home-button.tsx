import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';

// Home button: a large house icon centred in a bar at the bottom of the screen
// (Decision 089).
// Pass `confirm` to ask before leaving (e.g. part-way through creating a topic).
export function HomeButton({
  confirm,
}: {
  confirm?: { title: string; message: string };
}) {
  const router = useRouter();
  const insets = useSafeAreaInsets();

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
    <View style={[styles.bar, { paddingBottom: insets.bottom }]}>
      <Pressable
        style={styles.slot}
        onPressIn={() => {
          // Same soft tap as the dashboard's tab bar (see HapticTab).
          if (process.env.EXPO_OS === 'ios') {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          }
        }}
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel="Home"
      >
        <IconSymbol
          name="house.fill"
          size={40}
          color={Colors.light.tabIconDefault}
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    alignItems: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#D0D0D0',
    backgroundColor: '#FFFFFF',
  },

  slot: {
    height: 60,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
