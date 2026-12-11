import React, { useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, Platform, StyleSheet, View } from 'react-native';
import { COLORS, RADIUS } from '@/constants/theme';

interface VoiceWaveIndicatorProps {
  active?: boolean;
  color?: string;
}

const BAR_HEIGHTS = [16, 26, 20, 14];

export function VoiceWaveIndicator({
  active = true,
  color = COLORS.textInverse,
}: VoiceWaveIndicatorProps) {
  const anims = useRef(BAR_HEIGHTS.map(() => new Animated.Value(0.55))).current;

  useEffect(() => {
    let mounted = true;
    let loops: Animated.CompositeAnimation[] = [];

    AccessibilityInfo.isReduceMotionEnabled().then((reduceMotion) => {
      if (!mounted || reduceMotion || !active) {
        anims.forEach((a) => a.setValue(0.7));
        return;
      }

      loops = anims.map((anim, idx) =>
        Animated.loop(
          Animated.sequence([
            Animated.delay(idx * 160),
            Animated.timing(anim, {
              toValue: 1,
              duration: 650,
              useNativeDriver: Platform.OS !== 'web',
            }),
            Animated.timing(anim, {
              toValue: 0.45,
              duration: 650,
              useNativeDriver: Platform.OS !== 'web',
            }),
          ])
        )
      );
      loops.forEach((l) => l.start());
    });

    return () => {
      mounted = false;
      loops.forEach((l) => l.stop());
    };
  }, [active, anims]);

  return (
    <View style={styles.row} accessibilityElementsHidden>
      {BAR_HEIGHTS.map((h, i) => (
        <Animated.View
          key={i}
          style={[
            styles.bar,
            {
              height: h,
              backgroundColor: color,
              transform: [{ scaleY: anims[i] }],
            },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    height: 30,
  },
  bar: {
    width: 4,
    borderRadius: RADIUS.full,
  },
});
