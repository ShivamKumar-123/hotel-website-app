import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { describeApiError } from '../api/errors';
import { showAppDialog } from '../context/AppDialogContext';
import { useAuth } from '../context/AuthContext';
import { radius, spacing, useTheme } from '../theme';

type Props = {
  onSuccess: () => void;
  onRegisterPress: () => void;
  compact?: boolean;
};

export function LoginFormBody({ onSuccess, onRegisterPress, compact }: Props) {
  const { colors } = useTheme();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        card: {
          backgroundColor: colors.bgCard,
          borderRadius: radius.xl,
          padding: spacing.xl,
          borderWidth: 1,
          borderColor: colors.border,
        },
        cardCompact: { padding: spacing.lg },
        head: { color: colors.cream, fontSize: 24, fontWeight: '800' },
        sub: { color: colors.textMuted, marginTop: 6, marginBottom: spacing.lg },
        subCompact: { marginTop: 0, marginBottom: spacing.md },
        label: { color: colors.textMuted, marginBottom: 6, fontSize: 13, fontWeight: '600' },
        input: {
          backgroundColor: colors.surface,
          borderRadius: radius.md,
          padding: spacing.md,
          color: colors.cream,
          borderWidth: 1,
          borderColor: colors.border,
          marginBottom: spacing.md,
        },
        cta: {
          backgroundColor: colors.gold,
          borderRadius: radius.md,
          padding: spacing.md,
          alignItems: 'center',
          marginTop: spacing.sm,
        },
        ctaTxt: { color: colors.onGold, fontWeight: '800' },
        link: { marginTop: spacing.lg, alignItems: 'center' },
        linkTxt: { color: colors.gold, fontWeight: '600' },
      }),
    [colors]
  );

  const onLogin = async () => {
    if (!email.trim() || !password) {
      showAppDialog({
        title: 'Sign in',
        message: 'Enter email and password.',
        tone: 'warning',
      });
      return;
    }
    setBusy(true);
    try {
      await login(email.trim(), password);
      onSuccess();
    } catch (err) {
      showAppDialog({
        title: 'Sign in failed',
        message: describeApiError(err, 'Check your email and password.'),
        tone: 'danger',
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Animated.View
      entering={FadeInDown.duration(compact ? 280 : 360).delay(compact ? 0 : 0)}
      style={[styles.card, compact && styles.cardCompact]}
    >
      {!compact ? <Text style={styles.head}>Welcome back</Text> : null}
      <Text style={[styles.sub, compact && styles.subCompact]}>
        {compact ? 'Enter your email and password to continue.' : 'Use the email you registered with.'}
      </Text>
      <Text style={styles.label}>Email</Text>
      <TextInput
        style={styles.input}
        autoCapitalize="none"
        keyboardType="email-address"
        placeholder="you@example.com"
        placeholderTextColor={colors.textMuted}
        value={email}
        onChangeText={setEmail}
      />
      <Text style={styles.label}>Password</Text>
      <TextInput
        style={styles.input}
        secureTextEntry
        placeholder="••••••••"
        placeholderTextColor={colors.textMuted}
        value={password}
        onChangeText={setPassword}
      />
      <Pressable style={styles.cta} onPress={onLogin} disabled={busy}>
        <Text style={styles.ctaTxt}>{busy ? 'Signing in…' : 'Sign in'}</Text>
      </Pressable>
      <Pressable onPress={onRegisterPress} style={styles.link}>
        <Text style={styles.linkTxt}>New here? Create an account</Text>
      </Pressable>
    </Animated.View>
  );
}
