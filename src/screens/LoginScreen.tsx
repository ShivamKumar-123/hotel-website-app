import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useMemo } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';

import { WaveSeparator } from '../components/WaveSeparator';
import { LoginFormBody } from '../components/LoginFormBody';
import type { RootStackParamList } from '../navigation/types';
import { spacing, useTheme } from '../theme';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export function LoginScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation<Nav>();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        root: { flex: 1, backgroundColor: colors.bg, justifyContent: 'center' },
        pad: { padding: spacing.lg },
      }),
    [colors]
  );

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.pad}>
        <WaveSeparator colorTop={colors.bg} colorBottom={colors.surface} />
        <View style={{ height: spacing.md }} />
        <LoginFormBody
          onSuccess={() => navigation.reset({ index: 0, routes: [{ name: 'Main' }] })}
          onRegisterPress={() => navigation.replace('Register')}
        />
      </View>
    </KeyboardAvoidingView>
  );
}
