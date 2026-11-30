import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useState } from 'react';
import {
  Animated,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';

import { colors, fonts, gradients, radius, shadow } from '../src/theme';

export type IconName = keyof typeof Ionicons.glyphMap;

export function Logo({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const dimensions = size === 'lg' ? 44 : size === 'sm' ? 28 : 34;

  return (
    <View style={styles.logoRow}>
      <View
        style={[
          styles.logoMark,
          { width: dimensions, height: dimensions, borderRadius: dimensions * 0.32 },
        ]}>
        <LinearGradient
          colors={gradients.brand}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.logoMarkFill}>
          <Ionicons
            name="play"
            size={dimensions * 0.44}
            color="#04121A"
            style={{ marginLeft: 1 }}
          />
        </LinearGradient>
      </View>
      <Text
        style={[
          styles.logoWord,
          {
            fontSize: size === 'lg' ? 30 : size === 'sm' ? 18 : 23,
          },
        ]}>
        Luizen
      </Text>
    </View>
  );
}

export function IconButton({
  name,
  onPress,
  size = 20,
  label,
  active = false,
  style,
}: {
  name: IconName;
  onPress: () => void;
  size?: number;
  label?: string;
  active?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={8}
      style={({ pressed }) => [
        styles.iconButton,
        active && styles.iconButtonActive,
        pressed && { opacity: 0.7, transform: [{ scale: 0.96 }] },
        style,
      ]}>
      <Ionicons name={name} size={size} color={active ? colors.primary : colors.text} />
    </Pressable>
  );
}

export function Chip({
  label,
  active = false,
  onPress,
  style,
}: {
  label: string;
  active?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  const content = (
    <View style={[styles.chip, active && styles.chipActive, style]}>
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </View>
  );

  if (!onPress) return content;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [pressed && { opacity: 0.75 }]}>
      {content}
    </Pressable>
  );
}

export function PrimaryButton({
  label,
  icon = 'play',
  onPress,
  style,
}: {
  label: string;
  icon?: IconName;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        shadow.glow,
        { borderRadius: radius.full },
        pressed && { opacity: 0.9, transform: [{ scale: 0.98 }] },
        style,
      ]}>
      <LinearGradient
        colors={gradients.primaryButton}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.primaryButton}>
        <Ionicons name={icon} size={18} color="#04121A" />
        <Text style={styles.primaryButtonText}>{label}</Text>
      </LinearGradient>
    </Pressable>
  );
}

export function GhostButton({
  label,
  icon,
  onPress,
  active = false,
  style,
}: {
  label: string;
  icon: IconName;
  onPress: () => void;
  active?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.ghostButton,
        active && styles.ghostButtonActive,
        pressed && { opacity: 0.8 },
        style,
      ]}>
      <Ionicons
        name={icon}
        size={18}
        color={active ? colors.primary : colors.text}
      />
      <Text style={[styles.ghostButtonText, active && { color: colors.primary }]}>
        {label}
      </Text>
    </Pressable>
  );
}

export function RatingPill({
  score,
  compact = false,
}: {
  score?: number;
  compact?: boolean;
}) {
  if (!score) return null;

  return (
    <View style={[styles.rating, compact && styles.ratingCompact]}>
      <Ionicons name="star" size={compact ? 10 : 12} color={colors.gold} />
      <Text style={[styles.ratingText, compact && { fontSize: 11 }]}>
        {Math.round(score * 10) / 10}
      </Text>
    </View>
  );
}

export function SectionHeader({
  title,
  eyebrow,
  actionLabel,
  onAction,
}: {
  title: string;
  eyebrow?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <View style={styles.sectionHeader}>
      <View style={{ flex: 1 }}>
        {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
        <Text style={styles.sectionTitle}>{title}</Text>
      </View>
      {actionLabel && onAction ? (
        <Pressable
          onPress={onAction}
          hitSlop={10}
          style={({ pressed }) => [styles.sectionAction, pressed && { opacity: 0.6 }]}>
          <Text style={styles.sectionActionText}>{actionLabel}</Text>
          <Ionicons name="chevron-forward" size={14} color={colors.primary} />
        </Pressable>
      ) : null}
    </View>
  );
}

export function EmptyState({
  icon,
  title,
  message,
  actionLabel,
  onAction,
}: {
  icon: IconName;
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <View style={styles.empty}>
      <View style={styles.emptyIcon}>
        <Ionicons name={icon} size={28} color={colors.primary} />
      </View>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyMessage}>{message}</Text>
      {actionLabel && onAction ? (
        <PrimaryButton
          label={actionLabel}
          icon="compass"
          onPress={onAction}
          style={{ marginTop: 20 }}
        />
      ) : null}
    </View>
  );
}

export function ProgressBar({ value }: { value: number }) {
  const clamped = Math.max(0, Math.min(1, value));

  return (
    <View style={styles.progressTrack}>
      <View style={[styles.progressFill, { width: `${clamped * 100}%` }]} />
    </View>
  );
}

export function Skeleton({ style }: { style?: StyleProp<ViewStyle> }) {
  const [opacity] = useState(() => new Animated.Value(0.35));

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.7,
          duration: 850,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.35,
          duration: 850,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return <Animated.View style={[styles.skeleton, { opacity }, style]} />;
}

export function StatusDot({ online }: { online: boolean }) {
  return (
    <View
      style={[
        styles.statusDot,
        { backgroundColor: online ? colors.green : colors.gold },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logoMark: { overflow: 'hidden' },
  logoMarkFill: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoWord: {
    fontFamily: fonts.bold,
    color: colors.text,
    letterSpacing: -0.8,
  },
  iconButton: {
    width: 42,
    height: 42,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: colors.border,
  },
  iconButtonActive: {
    backgroundColor: colors.primarySoft,
    borderColor: 'rgba(62,232,242,0.35)',
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.full,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: {
    backgroundColor: colors.primarySoft,
    borderColor: 'rgba(62,232,242,0.45)',
  },
  chipText: {
    fontFamily: fonts.medium,
    fontSize: 12.5,
    color: colors.muted,
  },
  chipTextActive: { color: colors.primary },
  primaryButton: {
    height: 52,
    paddingHorizontal: 24,
    borderRadius: radius.full,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryButtonText: {
    fontFamily: fonts.bold,
    fontSize: 15.5,
    color: '#04121A',
    letterSpacing: -0.2,
  },
  ghostButton: {
    height: 52,
    paddingHorizontal: 20,
    borderRadius: radius.full,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: colors.border,
  },
  ghostButtonActive: {
    backgroundColor: colors.primarySoft,
    borderColor: 'rgba(62,232,242,0.4)',
  },
  ghostButtonText: {
    fontFamily: fonts.semibold,
    fontSize: 14.5,
    color: colors.text,
  },
  rating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.full,
    backgroundColor: 'rgba(5,7,13,0.72)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
  },
  ratingCompact: { paddingHorizontal: 6, paddingVertical: 3 },
  ratingText: {
    fontFamily: fonts.bold,
    fontSize: 12,
    color: colors.text,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 14,
    gap: 12,
  },
  eyebrow: {
    fontFamily: fonts.semibold,
    fontSize: 10.5,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: colors.primary,
    marginBottom: 4,
  },
  sectionTitle: {
    fontFamily: fonts.bold,
    fontSize: 20,
    letterSpacing: -0.5,
    color: colors.text,
  },
  sectionAction: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  sectionActionText: {
    fontFamily: fonts.semibold,
    fontSize: 12.5,
    color: colors.primary,
  },
  empty: {
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingVertical: 60,
  },
  emptyIcon: {
    width: 66,
    height: 66,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: 'rgba(62,232,242,0.25)',
    marginBottom: 18,
  },
  emptyTitle: {
    fontFamily: fonts.bold,
    fontSize: 19,
    color: colors.text,
    textAlign: 'center',
    marginBottom: 8,
  },
  emptyMessage: {
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 21,
    color: colors.muted,
    textAlign: 'center',
    maxWidth: 300,
  },
  progressTrack: {
    height: 4,
    borderRadius: radius.full,
    backgroundColor: 'rgba(255,255,255,0.14)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: radius.full,
    backgroundColor: colors.primary,
  },
  skeleton: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});
