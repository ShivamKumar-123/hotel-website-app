import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NavigationProp } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useMemo } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { WaveSeparator } from '../components/WaveSeparator';
import { useAuth } from '../context/AuthContext';
import { useLoginModal } from '../context/LoginModalContext';
import type { RootStackParamList, RootTabParamList } from '../navigation/types';
import { radius, spacing, useTheme, type ThemePreference } from '../theme';
import type { User } from '../types/api';

const PREFS: { key: ThemePreference; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { key: 'system', label: 'System', icon: 'phone-portrait-outline' },
  { key: 'light', label: 'Light', icon: 'sunny-outline' },
  { key: 'dark', label: 'Dark', icon: 'moon-outline' },
];

function userInitials(u: User): string {
  const a = (u.first_name?.trim()?.[0] ?? '').toUpperCase();
  const b = (u.last_name?.trim()?.[0] ?? '').toUpperCase();
  if (a || b) return `${a}${b}`;
  return (u.email?.trim()?.[0] ?? '?').toUpperCase();
}

export function AccountScreen() {
  const { colors, preference, setPreference } = useTheme();
  const { user, logout } = useAuth();
  const { openLoginModal } = useLoginModal();
  const navigation = useNavigation<NavigationProp<RootTabParamList>>();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        safe: { flex: 1, backgroundColor: colors.bg },
        scroll: { flex: 1 },
        scrollContent: { paddingHorizontal: spacing.md, paddingBottom: spacing.xl * 2 },
        headBlock: { paddingTop: spacing.sm, marginBottom: spacing.md },
        kickerRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: spacing.sm },
        kickerDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.gold },
        kicker: { color: colors.gold, fontSize: 11, fontWeight: '800', letterSpacing: 3 },
        title: { color: colors.cream, fontSize: 30, fontWeight: '800', letterSpacing: -0.8 },
        sub: { color: colors.textMuted, marginTop: 6, fontSize: 15, lineHeight: 22 },
        card: {
          backgroundColor: colors.bgCard,
          borderRadius: radius.xl,
          padding: spacing.lg,
          borderWidth: 1,
          borderColor: colors.border,
          overflow: 'hidden',
          ...Platform.select({
            ios: {
              shadowColor: colors.gold,
              shadowOffset: { width: 0, height: 10 },
              shadowOpacity: 0.08,
              shadowRadius: 18,
            },
            android: { elevation: 4 },
          }),
        },
        cardGlow: { ...StyleSheet.absoluteFillObject, opacity: 0.5 },
        sectionLabel: {
          color: colors.cream,
          fontSize: 17,
          fontWeight: '800',
          marginBottom: 4,
          letterSpacing: -0.3,
        },
        label: { color: colors.textMuted, fontSize: 14, lineHeight: 20 },
        themeRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.lg },
        themeChip: {
          flex: 1,
          alignItems: 'center',
          paddingVertical: spacing.md,
          borderRadius: radius.lg,
          borderWidth: 1,
          borderColor: colors.border,
          backgroundColor: colors.surface,
          gap: 6,
        },
        themeChipOn: {
          borderColor: colors.gold,
          backgroundColor: colors.gold + '14',
        },
        themeChipTxt: { color: colors.textMuted, fontWeight: '700', fontSize: 12 },
        themeChipTxtOn: { color: colors.gold },
        profileRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
        avatar: {
          width: 64,
          height: 64,
          borderRadius: 32,
          backgroundColor: colors.surface,
          borderWidth: 2,
          borderColor: colors.gold + '66',
          alignItems: 'center',
          justifyContent: 'center',
        },
        avatarTxt: { color: colors.gold, fontSize: 22, fontWeight: '800' },
        profileMeta: { flex: 1 },
        email: { color: colors.cream, fontSize: 17, fontWeight: '800' },
        meta: { color: colors.textMuted, marginTop: 4, fontSize: 15 },
        rolePill: {
          marginTop: spacing.md,
          alignSelf: 'flex-start',
          flexDirection: 'row',
          alignItems: 'center',
          gap: 6,
          paddingHorizontal: spacing.md,
          paddingVertical: 8,
          borderRadius: 999,
          backgroundColor: colors.surface,
          borderWidth: 1,
          borderColor: colors.border,
        },
        roleTxt: { color: colors.goldMuted, fontSize: 12, fontWeight: '700', textTransform: 'capitalize' },
        outline: {
          marginTop: spacing.lg,
          borderRadius: radius.lg,
          borderWidth: 1.5,
          borderColor: colors.danger + '99',
          overflow: 'hidden',
        },
        outlineInner: {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          paddingVertical: spacing.md,
        },
        outlineTxt: { color: colors.danger, fontWeight: '800', fontSize: 15 },
        guestHead: { color: colors.cream, fontSize: 21, fontWeight: '800', letterSpacing: -0.3 },
        guestBody: { color: colors.textMuted, marginTop: 8, lineHeight: 22, marginBottom: spacing.lg, fontSize: 15 },
        primary: { borderRadius: radius.lg, overflow: 'hidden' },
        primaryInner: {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          paddingVertical: spacing.md + 2,
        },
        primaryTxt: { color: colors.onGold, fontWeight: '800', fontSize: 16 },
        secondary: {
          marginTop: spacing.md,
          paddingVertical: spacing.md,
          alignItems: 'center',
          flexDirection: 'row',
          justifyContent: 'center',
          gap: 6,
        },
        secondaryTxt: { color: colors.gold, fontWeight: '700', fontSize: 15 },
        spacer: { height: spacing.lg },
      }),
    [colors]
  );

  const openLogin = () => openLoginModal();
  const openRegister = () => {
    navigation.getParent<NavigationProp<RootStackParamList>>()?.navigate('Register');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeInDown.springify().damping(16)} style={styles.headBlock}>
          <View style={styles.kickerRow}>
            <View style={styles.kickerDot} />
            <Text style={styles.kicker}>PROFILE</Text>
          </View>
          <Text style={styles.title}>Account</Text>
          <Text style={styles.sub}>Preferences and membership — all in one calm place.</Text>
        </Animated.View>

        <WaveSeparator colorTop={colors.bg} colorBottom={colors.surface} />

        <View style={[styles.card, { marginBottom: spacing.lg }]}>
          <LinearGradient
            colors={[colors.gold + '12', 'transparent']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.cardGlow}
          />
          <Text style={styles.sectionLabel}>Appearance</Text>
          <Text style={styles.label}>Match the device, or lock light / dark — your choice sticks.</Text>
          <View style={styles.themeRow}>
            {PREFS.map(({ key, label, icon }) => {
              const on = preference === key;
              return (
                <Pressable
                  key={key}
                  onPress={() => setPreference(key)}
                  style={[styles.themeChip, on && styles.themeChipOn]}
                >
                  <Ionicons name={icon} size={22} color={on ? colors.gold : colors.textMuted} />
                  <Text style={[styles.themeChipTxt, on && styles.themeChipTxtOn]}>{label}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <WaveSeparator colorTop={colors.surface} colorBottom={colors.bg} />

        {user ? (
          <View style={styles.card}>
            <Text style={styles.sectionLabel}>Membership</Text>
            <Text style={styles.label}>You are signed in with full booking access.</Text>
            <View style={[styles.profileRow, { marginTop: spacing.lg }]}>
              <LinearGradient
                colors={[colors.gold + '33', colors.surface]}
                style={styles.avatar}
              >
                <Text style={styles.avatarTxt}>{userInitials(user)}</Text>
              </LinearGradient>
              <View style={styles.profileMeta}>
                <Text style={styles.email} numberOfLines={1}>
                  {user.email}
                </Text>
                <Text style={styles.meta} numberOfLines={1}>
                  {user.first_name} {user.last_name}
                </Text>
              </View>
            </View>
            <View style={styles.rolePill}>
              <Ionicons name="shield-checkmark-outline" size={16} color={colors.gold} />
              <Text style={styles.roleTxt}>{user.role}</Text>
            </View>
            <Pressable style={styles.outline} onPress={() => logout()}>
              <View style={styles.outlineInner}>
                <Ionicons name="log-out-outline" size={20} color={colors.danger} />
                <Text style={styles.outlineTxt}>Sign out</Text>
              </View>
            </Pressable>
          </View>
        ) : (
          <View style={styles.card}>
            <LinearGradient
              colors={[colors.gold + '14', 'transparent']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.cardGlow}
            />
            <Text style={styles.guestHead}>Welcome to Aurum Grand</Text>
            <Text style={styles.guestBody}>
              Unlock curated rates, saved travellers, and post-stay reviews with one account.
            </Text>
            <Pressable style={styles.primary} onPress={openLogin}>
              <LinearGradient
                colors={[colors.gold, colors.goldMuted]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.primaryInner}
              >
                <Ionicons name="log-in-outline" size={20} color={colors.onGold} />
                <Text style={styles.primaryTxt}>Sign in</Text>
              </LinearGradient>
            </Pressable>
            <Pressable style={styles.secondary} onPress={openRegister}>
              <Text style={styles.secondaryTxt}>Create account</Text>
              <Ionicons name="arrow-forward" size={16} color={colors.gold} />
            </Pressable>
          </View>
        )}
        <View style={styles.spacer} />
      </ScrollView>
    </SafeAreaView>
  );
}
