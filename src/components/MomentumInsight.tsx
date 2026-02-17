import { Ionicons } from "@expo/vector-icons";
import React, { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { HabitStrength, MarkovMetrics } from "../markov/types";
import { spring } from "../motion/tokens";
import { colors, radii } from "../theme/tokens";
import GlassSurface from "./ui/GlassSurface";

interface MomentumInsightProps {
  metrics: MarkovMetrics | undefined;
  habitColor: string;
}

const STATE_LABELS: Record<HabitStrength, string> = {
  cold: "Building",
  unstable: "Growing",
  stable: "Strong",
  identity: "Locked in",
};

const STATE_EMOJI: Record<HabitStrength, string> = {
  cold: "🌱",
  unstable: "🌿",
  stable: "🌳",
  identity: "💎",
};

const STATE_COLORS: Record<HabitStrength, string> = {
  cold: colors.textMuted,
  unstable: colors.accentB,
  stable: colors.success,
  identity: colors.accentA,
};

function getCoachingMessage(
  state: HabitStrength,
  risk: number,
  momentum: number,
): string {
  if (state === "identity") {
    return "This habit is part of who you are. Keep going!";
  }
  if (state === "stable") {
    return "You're in a strong rhythm. Consistency is building.";
  }
  if (state === "unstable" && risk > 0.5) {
    return "Your habit is growing but fragile. Even a small step today helps.";
  }
  if (state === "unstable") {
    return "Building momentum. A few more days and it gets easier.";
  }
  if (state === "cold" && momentum > 0.3) {
    return "Starting fresh. Every check-in shifts the odds in your favor.";
  }
  return "Begin today. The first step is always the hardest.";
}

function MomentumInsight({ metrics, habitColor }: MomentumInsightProps) {
  const momentum = metrics?.momentum ?? 0.25;
  const risk = metrics?.risk ?? 0.75;
  const state = metrics?.currentState ?? "cold";
  const forecast7d = metrics?.forecast7d ?? 0.25;
  const forecast30d = metrics?.forecast30d ?? 0.25;

  const barWidth = useSharedValue(0);

  useEffect(() => {
    barWidth.value = withSpring(momentum, spring.soft);
  }, [momentum]);

  const barStyle = useAnimatedStyle(() => ({
    width: `${barWidth.value * 100}%`,
  }));

  const stateColor = STATE_COLORS[state];
  const pct = Math.round(momentum * 100);
  const riskPct = Math.round(risk * 100);
  const f7 = Math.round(forecast7d * 100);
  const f30 = Math.round(forecast30d * 100);

  const coaching = getCoachingMessage(state, risk, momentum);

  return (
    <GlassSurface style={styles.container}>
      {/* State + Momentum header */}
      <View style={styles.headerRow}>
        <Text style={styles.emoji}>{STATE_EMOJI[state]}</Text>
        <View style={styles.headerText}>
          <Text style={[styles.stateLabel, { color: stateColor }]}>
            {STATE_LABELS[state]}
          </Text>
          <Text style={styles.momentumValue}>
            Momentum <Text style={{ color: stateColor, fontWeight: "800" }}>{pct}%</Text>
          </Text>
        </View>
      </View>

      {/* Progress bar */}
      <View style={styles.track}>
        <Animated.View
          style={[styles.fill, { backgroundColor: stateColor }, barStyle]}
        />
      </View>

      {/* Coaching message */}
      <Text style={styles.coaching}>{coaching}</Text>

      {/* Metrics grid */}
      <View style={styles.metricsRow}>
        <View style={styles.metricItem}>
          <Ionicons name="shield-outline" size={14} color={risk > 0.5 ? colors.danger : colors.success} />
          <Text style={styles.metricLabel}>Risk</Text>
          <Text style={[styles.metricValue, { color: risk > 0.5 ? colors.danger : colors.success }]}>
            {riskPct}%
          </Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.metricItem}>
          <Ionicons name="calendar-outline" size={14} color={colors.textSecondary} />
          <Text style={styles.metricLabel}>7 days</Text>
          <Text style={styles.metricValue}>{f7}%</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.metricItem}>
          <Ionicons name="trending-up-outline" size={14} color={colors.textSecondary} />
          <Text style={styles.metricLabel}>30 days</Text>
          <Text style={styles.metricValue}>{f30}%</Text>
        </View>
      </View>
    </GlassSurface>
  );
}

export default React.memo(MomentumInsight);

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    padding: 16,
    marginBottom: 12,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 12,
  },
  emoji: {
    fontSize: 28,
  },
  headerText: {
    flex: 1,
  },
  stateLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.4,
    textTransform: "uppercase",
    marginBottom: 2,
  },
  momentumValue: {
    fontSize: 15,
    fontWeight: "500",
    color: colors.text,
  },
  track: {
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.glass,
    overflow: "hidden",
    marginBottom: 12,
  },
  fill: {
    height: "100%",
    borderRadius: 3,
    minWidth: 2,
  },
  coaching: {
    fontSize: 13,
    fontWeight: "500",
    color: colors.textSecondary,
    lineHeight: 18,
    marginBottom: 14,
  },
  metricsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.glass,
    borderRadius: radii.xs,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  metricItem: {
    flex: 1,
    alignItems: "center",
    gap: 3,
  },
  metricLabel: {
    fontSize: 10,
    fontWeight: "500",
    color: colors.textFaint,
    textTransform: "uppercase",
    letterSpacing: 0.3,
  },
  metricValue: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.text,
    letterSpacing: -0.3,
  },
  divider: {
    width: 1,
    height: 28,
    backgroundColor: colors.border,
  },
});
