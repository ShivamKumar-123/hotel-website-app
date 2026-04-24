import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { describeApiError } from '../api/errors';
import { WaveSeparator } from '../components/WaveSeparator';
import { showAppDialog } from '../context/AppDialogContext';
import { useAuth } from '../context/AuthContext';
import type { RootStackParamList } from '../navigation/types';
import { radius, spacing, useTheme } from '../theme';

type Nav = NativeStackNavigationProp<RootStackParamList>;

function Field({
  label,
  value,
  onChangeText,
  secure,
  autoCapitalize,
  keyboardType,
}: {
  label: string;
  value: string;
  onChangeText: (t: string) => void;
  secure?: boolean;
  autoCapitalize?: 'none' | 'sentences';
  keyboardType?: 'default' | 'email-address' | 'phone-pad';
}) {
  const { colors } = useTheme();
  const styles = useMemo(
    () =>
      StyleSheet.create({
        label: { color: colors.textMuted, marginBottom: 6, fontSize: 13, fontWeight: '600' },
        input: {
          backgroundColor: colors.bgCard,
          borderRadius: radius.md,
          padding: spacing.md,
          color: colors.cream,
          borderWidth: 1,
          borderColor: colors.border,
        },
      }),
    [colors]
  );

  return (
    <View style={{ marginBottom: spacing.md }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        secureTextEntry={secure}
        autoCapitalize={autoCapitalize ?? 'sentences'}
        keyboardType={keyboardType ?? 'default'}
        placeholderTextColor={colors.textMuted}
      />
    </View>
  );
}

export function RegisterScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation<Nav>();
  const { register } = useAuth();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [password2, setPassword2] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [busy, setBusy] = useState(false);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        root: { flex: 1, backgroundColor: colors.bg },
        scroll: { padding: spacing.lg, paddingBottom: 48 },
        head: { color: colors.cream, fontSize: 24, fontWeight: '800' },
        sub: { color: colors.textMuted, marginTop: 6, marginBottom: spacing.lg },
        cta: {
          backgroundColor: colors.gold,
          borderRadius: radius.md,
          padding: spacing.md,
          alignItems: 'center',
          marginTop: spacing.md,
        },
        ctaTxt: { color: colors.onGold, fontWeight: '800' },
        link: { marginTop: spacing.lg, alignItems: 'center' },
        linkTxt: { color: colors.gold, fontWeight: '600' },
      }),
    [colors]
  );

  const onSubmit = async () => {
    if (!username.trim() || !email.trim() || password.length < 8) {
      showAppDialog({
        title: 'Register',
        message: 'Username, email, and password (8+ chars) are required.',
        tone: 'warning',
      });
      return;
    }
    if (password !== password2) {
      showAppDialog({ title: 'Register', message: 'Passwords do not match.', tone: 'warning' });
      return;
    }
    setBusy(true);
    try {
      await register({
        username: username.trim(),
        email: email.trim(),
        password,
        password_confirm: password2,
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        phone: phone.trim(),
      });
      navigation.reset({ index: 0, routes: [{ name: 'Main' }] });
    } catch (err) {
      showAppDialog({
        title: 'Could not register',
        message: describeApiError(err, 'Registration failed.'),
        tone: 'danger',
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.scroll}>
        <WaveSeparator colorTop={colors.bg} colorBottom={colors.surface} />
        <View style={{ height: spacing.md }} />
        <Animated.View entering={FadeInDown.springify().damping(16)}>
          <Text style={styles.head}>Join Aurum Grand</Text>
          <Text style={styles.sub}>Book suites and share your stays.</Text>

          <Field label="Username" value={username} onChangeText={setUsername} autoCapitalize="none" />
          <Field label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
          <Field label="Password" value={password} onChangeText={setPassword} secure />
          <Field label="Confirm password" value={password2} onChangeText={setPassword2} secure />
          <Field label="First name" value={firstName} onChangeText={setFirstName} />
          <Field label="Last name" value={lastName} onChangeText={setLastName} />
          <Field label="Phone (optional)" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />

          <WaveSeparator colorTop={colors.surface} colorBottom={colors.bg} />
          <View style={{ height: spacing.md }} />

          <Pressable style={styles.cta} onPress={onSubmit} disabled={busy}>
            <Text style={styles.ctaTxt}>{busy ? 'Creating…' : 'Create account'}</Text>
          </Pressable>
          <Pressable onPress={() => navigation.navigate('Login')} style={styles.link}>
            <Text style={styles.linkTxt}>Already have an account? Sign in</Text>
          </Pressable>
        </Animated.View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
