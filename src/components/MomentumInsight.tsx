import { Ionicons } from '@expo/vector-icons';
import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import {
  selectInsightDisplay,
  selectMomentumDisplay,
  selectRiskDisplay,
} from '../markov/markovSelectors';
import { MarkovSnapshot } from '../markov/types';
import { spring, timing } from '../motion/tokens';
import { colors, radii } from '../theme/tokens';
import GlassSurface from './ui/GlassSurface';

interface MomentumInsightProps {
  snapshot: MarkovSnapshot | null;
  habitColor: string;
}

function MomentumInsight({ snapshot, habitColor }: MomentumInsightProps) {
  const { momentum, label, color: stateColor } = selectMomentumDisplay(snapshot);
  const { level: riskLevel, copy: riskCopy, show: showRisk } = selectRiskDisplay(snapshot);
  const { insightText, ifDoChance, ifSkipChance, tomorrowChance } = selectInsightDisplay(snapshot);

  const barWidth = useSharedValue(0);
  const fadeIn = useSharedValue(0);

  useEffect(() => {
    barWidth.value = withSpring(momentum / 100, spring.soft);
    fadeIn.value = withTiming(1, timing.emphasized);
  }, [momentum]);

  const barStyle = useAnimatedStyle(() => ({
    width: `${barWidth.value * 100}%`,
  }));

  const containerFade = useAnimatedStyle(() => ({
    opacity: fadeIn.value,
  }));

  return (
    <Animated.View style={containerFade}>
      <GlassSurface style={styles.card}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <View style={[styles.dot, { backgroundColor: stateColor }]} />
            <Text style={styles.title}>Momentum</Text>
          </View>
          <View style={styles.headerRight}>
            <Text style={[styles.momentumValue, { color: stateColor }]}>
              {momentum}%
            </Text>
            <Text style={[styles.stabilityLabel, { color: stateColor }]}>
              {label}
            </Text>
          </View>
        </View>

        {/* Progress bar */}
        <View style={styles.track}>
          <Animated.View
            style={[styles.fill, { backgroundColor: stateColor }, barStyle]}
          />
        </View>

        {/* Tomorrow chance */}
        <View style={styles.tomorrowRow}>
          <Ionicons name="arrow-forward-circle" size={14} color={colors.textSecondary} />
          <Text style={styles.tomorrowLabel}>Tomorrow chance</Text>
          <Text style={[styles.tomorrowValue, { color: habitColor }]}>
            {tomorrowChance}%
          </Text>
        </View>

        {/* What-if section */}
        <View style={styles.whatIfContainer}>
          <View style={styles.whatIfRow}>
            <View style={[styles.whatIfDot, { backgroundColor: colors.success }]} />
            <Text style={styles.whatIfLabel}>If you do it today</Text>
            <Text style={[styles.whatIfValue, { color: colors.success }]}>
              {ifDoChance}%
            </Text>
          </View>
          <View style={styles.whatIfRow}>
            <View style={[styles.whatIfDot, { backgroundColor: colors.danger + '80' }]} />
            <Text style={styles.whatIfLabel}>If you skip today</Text>
            <Text style={[styles.whatIfValue, { color: colors.textSecondary }]}>
              {ifSkipChance}%
            </Text>
          </View>
        </View>

        {/* Insight copy */}
        <Text style={styles.insightText}>{insightText}</Text>

        {/* Risk warning */}
        {showRisk && (
          <View style={[
            styles.riskBanner,
            riskLevel === 'HIGH'
              ? styles.riskHigh
              : styles.riskMedium,
          ]}>
            <Ionicons
              name={riskLevel === 'HIGH' ? 'alert-circle' : 'information-circle'}
              size={14}
              color={riskLevel === 'HIGH' ? colors.danger : colors.accentA}
            />
            <Text style={[
              styles.riskText,
              { color: riskLevel === 'HIGH' ? colors.danger : colors.accentA },
            ]}>
              {riskCopy}
            </Text>
          </View>
        )}
      </GlassSurface>
    </Animated.View>
  );
}

export default React.memo(MomentumInsight);

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    padding: 16,
    marginBottom: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  headerRight: {
    alignItems: 'flex-end',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    letterSpacing: -0.2,
  },
  momentumValue: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  stabilityLabel: {
    fontSize: 11,
    fontWeight: '500',
    letterSpacing: -0.1,
    marginTop: 1,
  },
  track: {
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.glassStrong,
    overflow: 'hidden',
    marginBottom: 14,
  },
  fill: {
    height: '100%',
    borderRadius: 2,
  },
  tomorrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },
  tomorrowLabel: {
    flex: 1,
    fontSize: 13,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  tomorrowValue: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  whatIfContainer: {
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: colors.glass,
    borderRadius: radii.xs,
    marginBottom: 12,
  },
  whatIfRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  whatIfDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
  whatIfLabel: {
    flex: 1,
    fontSize: 12,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  whatIfValue: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  insightText: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.textMuted,
    lineHeight: 18,
    marginBottom: 4,
  },
  riskBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: radii.xs,
    marginTop: 8,
  },
  riskHigh: {
    backgroundColor: colors.danger + '14',
  },
  riskMedium: {
    backgroundColor: colors.accentA + '14',
  },
  riskText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 16,
  },
});
