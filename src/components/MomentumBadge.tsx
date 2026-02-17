import React, { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { HabitStrength, MarkovMetrics } from "../markov/types";
import { spring, timing } from "../motion/tokens";
import { colors } from "../theme/tokens";

interface MomentumBadgeProps {
  metrics: MarkovMetrics | undefined;
  habitColor: string;
}

const STATE_LABELS: Record<HabitStrength, string> = {
  cold: "Building",
  unstable: "Growing",
  stable: "Strong",
  identity: "Locked in",
};

const STATE_COLORS: Record<HabitStrength, string> = {
  cold: colors.textMuted,
  unstable: colors.accentB,
  stable: colors.success,
  identity: colors.accentA,
};

function MomentumBadge({ metrics, habitColor }: MomentumBadgeProps) {
  const barWidth = useSharedValue(0);

  const momentum = metrics?.momentum ?? 0.25;
  const state = metrics?.currentState ?? "cold";

  useEffect(() => {
    barWidth.value = withSpring(momentum, spring.soft);
  }, [momentum]);

  const barStyle = useAnimatedStyle(() => ({
    width: `${barWidth.value * 100}%`,
  }));

  const stateColor = STATE_COLORS[state];
  const pct = Math.round(momentum * 100);

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <View style={[styles.dot, { backgroundColor: stateColor }]} />
        <Text style={[styles.label, { color: stateColor }]}>
          {STATE_LABELS[state]}
        </Text>
        <Text style={styles.pct}>{pct}%</Text>
      </View>
      <View style={styles.track}>
        <Animated.View
          style={[styles.fill, { backgroundColor: stateColor }, barStyle]}
        />
      </View>
    </View>
  );
}

export default React.memo(MomentumBadge);

const styles = StyleSheet.create({
  container: {
    gap: 5,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  label: {
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 0.2,
    textTransform: "uppercase",
  },
  pct: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.textSecondary,
    marginLeft: "auto",
  },
  track: {
    height: 3,
    borderRadius: 1.5,
    backgroundColor: colors.glass,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    borderRadius: 1.5,
    minWidth: 2,
  },
});
