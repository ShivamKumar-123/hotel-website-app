import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { radius, spacing, useTheme } from '../theme';

export type AppDialogButton = {
  text: string;
  onPress?: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
};

export type AppDialogOptions = {
  title: string;
  message: string;
  buttons?: AppDialogButton[];
  /** Tap outside to close (default: true if one or zero custom buttons). */
  dismissOnBackdrop?: boolean;
  tone?: 'default' | 'success' | 'warning' | 'danger';
};

let setDialogState: ((opts: AppDialogOptions | null) => void) | null = null;

/** Global themed dialog (replaces Alert.alert). */
export function showAppDialog(opts: AppDialogOptions) {
  setDialogState?.(opts);
}

export function hideAppDialog() {
  setDialogState?.(null);
}

export function AppDialogProvider({ children }: { children: React.ReactNode }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [state, setState] = useState<AppDialogOptions | null>(null);

  useEffect(() => {
    setDialogState = setState;
    return () => {
      setDialogState = null;
    };
  }, []);

  const dismiss = useCallback(() => setState(null), []);

  const onBackdrop = useCallback(() => {
    const dismissable =
      state?.dismissOnBackdrop ??
      (state?.buttons == null || state.buttons.length <= 1);
    if (dismissable) dismiss();
  }, [dismiss, state]);

  const onButton = useCallback(
    (btn: AppDialogButton) => {
      btn.onPress?.();
      dismiss();
    },
    [dismiss]
  );

  const buttons =
    state?.buttons && state.buttons.length > 0
      ? state.buttons
      : [{ text: 'OK', variant: 'primary' as const } satisfies AppDialogButton];

  const tone = state?.tone ?? 'default';
  const iconName: React.ComponentProps<typeof Ionicons>['name'] =
    tone === 'success'
      ? 'checkmark-circle'
      : tone === 'warning'
        ? 'alert-circle'
        : tone === 'danger'
          ? 'warning'
          : 'information-circle';

  const iconColor =
    tone === 'success'
      ? colors.success
      : tone === 'warning'
        ? colors.gold
        : tone === 'danger'
          ? colors.danger
          : colors.gold;

  const styles = useMemo(
    () =>
      StyleSheet.create({
        flex: { flex: 1, justifyContent: 'center', paddingHorizontal: spacing.lg },
        backdrop: { ...StyleSheet.absoluteFillObject },
        cardShell: {
          maxWidth: 400,
          width: width - spacing.lg * 2,
          alignSelf: 'center',
          borderRadius: radius.xl + 4,
          padding: 2,
          overflow: 'hidden',
          ...Platform.select({
            ios: {
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 24 },
              shadowOpacity: 0.45,
              shadowRadius: 32,
            },
            android: { elevation: 24 },
          }),
        },
        cardGrad: { borderRadius: radius.xl + 2, overflow: 'hidden' },
        cardInner: {
          backgroundColor: colors.bgCard,
          padding: spacing.xl,
          paddingTop: spacing.lg + 4,
        },
        iconRing: {
          width: 52,
          height: 52,
          borderRadius: 26,
          backgroundColor: colors.surface,
          borderWidth: 1,
          borderColor: colors.border,
          alignItems: 'center',
          justifyContent: 'center',
          alignSelf: 'center',
          marginBottom: spacing.md,
        },
        title: {
          color: colors.cream,
          fontSize: 22,
          fontWeight: '800',
          textAlign: 'center',
          letterSpacing: -0.4,
        },
        message: {
          color: colors.textMuted,
          fontSize: 15,
          lineHeight: 23,
          textAlign: 'center',
          marginTop: spacing.sm,
          marginBottom: spacing.lg,
        },
        btnRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, justifyContent: 'center' },
        btnRowStack: { gap: spacing.sm },
        btnPrimary: {
          flexGrow: 1,
          minWidth: 120,
          paddingVertical: 14,
          paddingHorizontal: spacing.lg,
          borderRadius: radius.md,
          backgroundColor: colors.gold,
          alignItems: 'center',
        },
        btnPrimaryTxt: { color: colors.onGold, fontSize: 16, fontWeight: '800' },
        btnSecondary: {
          flexGrow: 1,
          minWidth: 120,
          paddingVertical: 14,
          paddingHorizontal: spacing.lg,
          borderRadius: radius.md,
          borderWidth: 1.5,
          borderColor: colors.border,
          backgroundColor: colors.surface,
          alignItems: 'center',
        },
        btnSecondaryTxt: { color: colors.cream, fontSize: 16, fontWeight: '700' },
        btnDanger: {
          flexGrow: 1,
          minWidth: 120,
          paddingVertical: 14,
          paddingHorizontal: spacing.lg,
          borderRadius: radius.md,
          backgroundColor: colors.danger + '22',
          borderWidth: 1,
          borderColor: colors.danger + '55',
          alignItems: 'center',
        },
        btnDangerTxt: { color: colors.danger, fontSize: 16, fontWeight: '800' },
      }),
    [colors, width]
  );

  const cardMaxH = Math.min(480, width * 1.2);

  return (
    <>
      {children}
      <Modal visible={!!state} transparent animationType="none" onRequestClose={dismiss} statusBarTranslucent>
        {state ? (
          <View style={[styles.flex, { paddingBottom: Math.max(insets.bottom, spacing.md) }]}>
            <Pressable style={StyleSheet.absoluteFill} onPress={onBackdrop}>
              <Animated.View entering={FadeIn.duration(220)} style={StyleSheet.absoluteFill}>
                <LinearGradient
                  colors={['rgba(0,0,0,0.55)', 'rgba(8,6,4,0.88)']}
                  style={styles.backdrop}
                />
              </Animated.View>
            </Pressable>

            <Animated.View entering={ZoomIn.springify().damping(16).stiffness(200)} style={styles.cardShell}>
              <LinearGradient
                colors={[colors.gold + 'CC', colors.goldMuted + '66', colors.bgCard]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.cardGrad}
              >
                <View style={styles.cardInner}>
                  <View style={styles.iconRing}>
                    <Ionicons name={iconName} size={28} color={iconColor} />
                  </View>
                  <Text style={styles.title}>{state.title}</Text>
                  <ScrollView
                    style={{ maxHeight: cardMaxH * 0.35 }}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                  >
                    <Text style={styles.message}>{state.message}</Text>
                  </ScrollView>
                  <View style={buttons.length > 2 ? styles.btnRowStack : styles.btnRow}>
                    {buttons.map((btn, i) => {
                      const v = btn.variant ?? (btn.text === 'Cancel' ? 'secondary' : 'primary');
                      if (v === 'danger') {
                        return (
                          <Pressable
                            key={`${btn.text}-${i}`}
                            style={({ pressed }) => [styles.btnDanger, pressed && { opacity: 0.88 }]}
                            onPress={() => onButton(btn)}
                          >
                            <Text style={styles.btnDangerTxt}>{btn.text}</Text>
                          </Pressable>
                        );
                      }
                      if (v === 'secondary') {
                        return (
                          <Pressable
                            key={`${btn.text}-${i}`}
                            style={({ pressed }) => [styles.btnSecondary, pressed && { opacity: 0.9 }]}
                            onPress={() => onButton(btn)}
                          >
                            <Text style={styles.btnSecondaryTxt}>{btn.text}</Text>
                          </Pressable>
                        );
                      }
                      return (
                        <Pressable
                          key={`${btn.text}-${i}`}
                          style={({ pressed }) => [styles.btnPrimary, pressed && { opacity: 0.92 }]}
                          onPress={() => onButton(btn)}
                        >
                          <Text style={styles.btnPrimaryTxt}>{btn.text}</Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              </LinearGradient>
            </Animated.View>
          </View>
        ) : null}
      </Modal>
    </>
  );
}
