import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { selectMomentumDisplay, selectRiskDisplay } from '../markov/markovSelectors';
import { MarkovSnapshot } from '../markov/types';
import { spring, timing } from '../motion/tokens';
import { colors } from '../theme/tokens';

interface MomentumBadgeProps {
  snapshot: MarkovSnapshot | null;
  compact?: boolean;
}

function MomentumBadge({ snapshot, compact = false }: MomentumBadgeProps) {
  const { momentum, label, color } = selectMomentumDisplay(snapshot);
  const { level: riskLevel } = selectRiskDisplay(snapshot);

  const barWidth = useSharedValue(0);
  const badgeOpacity = useSharedValue(0);

  useEffect(() => {
    barWidth.value = withSpring(momentum / 100, spring.soft);
    badgeOpacity.value = withTiming(1, timing.emphasized);
  }, [momentum]);

  const barStyle = useAnimatedStyle(() => ({
    width: `${barWidth.value * 100}%`,
  }));

  const containerStyle = useAnimatedStyle(() => ({
    opacity: badgeOpacity.value,
  }));

  if (compact) {
    return (
      <Animated.View style={[styles.compactContainer, containerStyle]}>
        <View style={[styles.dot, { backgroundColor: color }]} />
        <Text style={[styles.compactValue, { color }]}>{momentum}%</Text>
      </Animated.View>
    );
  }

  return (
    <Animated.View style={[styles.container, containerStyle]}>
      <View style={styles.topRow}>
        <View style={styles.labelRow}>
          <View style={[styles.dot, { backgroundColor: color }]} />
          <Text style={styles.label}>Momentum</Text>
        </View>
        <Text style={[styles.value, { color }]}>{momentum}%</Text>
      </View>
      <View style={styles.track}>
        <Animated.View
          style={[styles.fill, { backgroundColor: color }, barStyle]}
        />
      </View>
      <Text style={[styles.stabilityLabel, { color }]}>{label}</Text>
    </Animated.View>
  );
}

export default React.memo(MomentumBadge);

const styles = StyleSheet.create({
  container: {
    gap: 6,
  },
  compactContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  label: {
    fontSize: 11,
    fontWeight: '500',
    color: colors.textSecondary,
    letterSpacing: 0.3,
    textTransform: 'uppercase',
  },
  value: {
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  track: {
    height: 3,
    borderRadius: 1.5,
    backgroundColor: colors.glassStrong,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 1.5,
  },
  stabilityLabel: {
    fontSize: 11,
    fontWeight: '500',
    letterSpacing: -0.1,
  },
  compactValue: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
});
