import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NavigationProp } from '@react-navigation/native';
import { useQuery } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useMemo, useState } from 'react';
import { Keyboard, Pressable, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { api } from '../api/client';
import { mediaUrl } from '../config';
import { showAppDialog } from '../context/AppDialogContext';
import { useAuth } from '../context/AuthContext';
import type { RootStackParamList } from '../navigation/types';
import { HOTEL_STOCK_IMAGES } from '../constants/hotelStockImages';
import { spacing, useTheme, type ThemePreference } from '../theme';
import type { HomeContent } from '../types/api';

/** Garden, room, lobby — when API hero is empty. */
const FALLBACK_HOTEL_IMAGES = [
  HOTEL_STOCK_IMAGES.gardenResort,
  HOTEL_STOCK_IMAGES.roomWarm,
  HOTEL_STOCK_IMAGES.lobby,
];

const AVATARS = [
  'https://images.unsplash.com/photo-1633332755192-727a05c4013d?q=80&w=80',
  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=80',
  'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=80&h=80&auto=format&fit=crop',
];

function BrandLogo() {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <Svg width={30} height={30} viewBox="0 0 31 40" fill="none">
        <Path
          d="m8.75 11.3 6.75 3.884 6.75-3.885M8.75 34.58v-7.755L2 22.939m27 0-6.75 3.885v7.754M2.405 15.408 15.5 22.954l13.095-7.546M15.5 38V22.939M29 28.915V16.962a2.98 2.98 0 0 0-1.5-2.585L17 8.4a3.01 3.01 0 0 0-3 0L3.5 14.377A3 3 0 0 0 2 16.962v11.953A2.98 2.98 0 0 0 3.5 31.5L14 37.477a3.01 3.01 0 0 0 3 0L27.5 31.5a3 3 0 0 0 1.5-2.585"
          stroke="#fff"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
      <Text style={styles.brandText}>AURUM</Text>
    </View>
  );
}

const THEME_CYCLE: ThemePreference[] = ['system', 'light', 'dark'];

export function HeroSection() {
  const { colors, preference, setPreference } = useTheme();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const { user, logout } = useAuth();
  const [email, setEmail] = useState('');
  const [bgIndex, setBgIndex] = useState(0);

  const onSignupOrLogout = () => {
    if (user) {
      showAppDialog({
        title: 'Log out',
        message: 'Are you sure you want to sign out?',
        dismissOnBackdrop: false,
        buttons: [
          { text: 'Cancel', variant: 'secondary' },
          { text: 'Log out', variant: 'danger', onPress: () => logout() },
        ],
      });
    } else {
      navigation.navigate('Register');
    }
  };

  const { data: home } = useQuery({
    queryKey: ['home-content'],
    queryFn: async () => {
      const { data } = await api.get<HomeContent>('/home-content/');
      return data;
    },
  });

  const bgImages = useMemo(() => {
    const fromBackend = (home?.hero_carousel ?? [])
      .map((slide) => mediaUrl(slide.image))
      .filter(Boolean);
    return fromBackend.length > 0 ? fromBackend : FALLBACK_HOTEL_IMAGES;
  }, [home?.hero_carousel]);

  useEffect(() => {
    if (bgImages.length <= 1) return;
    const id = setInterval(() => {
      setBgIndex((i) => (i + 1) % bgImages.length);
    }, 6000);
    return () => clearInterval(id);
  }, [bgImages.length]);

  const currentBg = bgImages[bgIndex % bgImages.length];

  const themed = useMemo(
    () =>
      StyleSheet.create({
        shell: {
          width: '100%',
          paddingTop: insets.top,
          paddingBottom: spacing.xl + spacing.lg,
          backgroundColor: colors.heroBg,
        },
        overlay: {
          ...StyleSheet.absoluteFillObject,
          backgroundColor: 'rgba(12,11,10,0.55)',
        },
        signupBtn: {
          backgroundColor: '#ffffff',
          paddingHorizontal: 22,
          paddingVertical: 10,
          borderRadius: 999,
        },
        joinPill: {
          flexDirection: 'row',
          alignItems: 'center',
          alignSelf: 'center',
          paddingHorizontal: 10,
          paddingVertical: 6,
          borderRadius: 999,
          borderWidth: 1,
          borderColor: 'rgba(255,255,255,0.35)',
          marginTop: spacing.xl + spacing.md,
        },
        heroTitle: {
          fontSize: width < 380 ? 36 : 44,
          lineHeight: width < 380 ? 42 : 50,
          color: '#ffffff',
          textAlign: 'center',
          marginTop: spacing.lg,
          paddingHorizontal: spacing.md,
          fontWeight: '400',
          fontStyle: 'italic',
          letterSpacing: 0.3,
        },
        heroTitleAccent: {
          color: colors.gold,
          fontStyle: 'italic',
        },
        formShell: {
          flexDirection: 'row',
          alignItems: 'center',
          alignSelf: 'center',
          marginTop: spacing.xl,
          height: 60,
          width: '92%',
          maxWidth: 520,
          borderRadius: 999,
          borderWidth: 1,
          borderColor: 'rgba(255,255,255,0.55)',
          paddingLeft: 20,
          paddingRight: 6,
        },
        earlyBtn: {
          height: 48,
          paddingHorizontal: 22,
          borderRadius: 999,
          backgroundColor: '#ffffff',
          alignItems: 'center',
          justifyContent: 'center',
        },
        themeBtn: {
          padding: 8,
          borderRadius: 999,
          borderWidth: 1,
          borderColor: 'rgba(255,255,255,0.35)',
        },
      }),
    [colors, insets.top, width]
  );

  const cycleTheme = () => {
    const i = THEME_CYCLE.indexOf(preference);
    const next = THEME_CYCLE[(i === -1 ? 0 : i + 1) % THEME_CYCLE.length];
    setPreference(next);
  };

  const onEarlyAccess = () => {
    Keyboard.dismiss();
    const trimmed = email.trim();
    if (!trimmed || !/^\S+@\S+\.\S+$/.test(trimmed)) {
      showAppDialog({
        title: 'Invalid email',
        message: 'Please enter a valid email address.',
        tone: 'warning',
      });
      return;
    }
    showAppDialog({
      title: 'You are on the list',
      message: `We'll reach out to ${trimmed} with early access details.`,
      tone: 'success',
    });
    setEmail('');
  };

  return (
    <View style={themed.shell}>
      <Image
        source={{ uri: currentBg }}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        transition={600}
        cachePolicy="memory-disk"
      />
      <LinearGradient
        colors={['rgba(12,11,10,0.55)', 'rgba(12,11,10,0.75)', 'rgba(12,11,10,0.92)']}
        locations={[0, 0.55, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={themed.overlay}
        pointerEvents="none"
      />

      <View style={styles.nav}>
        <BrandLogo />
        <View style={styles.navRight}>
          <Pressable
            onPress={cycleTheme}
            accessibilityRole="button"
            accessibilityLabel={`Theme: ${preference}. Tap to switch appearance.`}
            style={({ pressed }) => [themed.themeBtn, pressed && { opacity: 0.85 }]}
          >
            <Ionicons name="contrast-outline" size={22} color="#ffffff" />
          </Pressable>
          <Pressable
            onPress={onSignupOrLogout}
            style={({ pressed }) => [themed.signupBtn, pressed && { opacity: 0.85 }]}
          >
            <Text style={styles.signupTxt}>{user ? 'Log out' : 'Sign up'}</Text>
          </Pressable>
        </View>
      </View>

      <Animated.View entering={FadeInDown.duration(500)} style={themed.joinPill}>
        <View style={styles.avatarStack}>
          {AVATARS.map((uri, i) => (
            <Image
              key={uri}
              source={{ uri }}
              style={[
                styles.avatar,
                i > 0 && { marginLeft: -10 },
              ]}
              contentFit="cover"
            />
          ))}
        </View>
        <Text style={styles.joinTxt}>Join 1m+ travellers worldwide</Text>
      </Animated.View>

      <Animated.Text entering={FadeInUp.delay(120).duration(600)} style={themed.heroTitle}>
        Stays that feel{' '}
        <Text style={themed.heroTitleAccent}>effortlessly</Text>
        {' '}grand.
      </Animated.Text>

      <Animated.Text entering={FadeInUp.delay(220).duration(600)} style={styles.tagline}>
        Flexible rates, thoughtful spaces and the freedom to travel your way.
        No limitations, no compromises.
      </Animated.Text>

      <Animated.Text entering={FadeInUp.delay(320).duration(600)} style={styles.subTagline}>
        Reserve your stay early and unlock our limited-time founding rate.
      </Animated.Text>

      <Animated.View entering={FadeInUp.delay(420).duration(600)} style={themed.formShell}>
        <TextInput
          value={email}
          onChangeText={setEmail}
          placeholder="Enter email address"
          placeholderTextColor="rgba(255,255,255,0.7)"
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          returnKeyType="go"
          onSubmitEditing={onEarlyAccess}
          style={styles.emailInput}
        />
        <Pressable
          onPress={onEarlyAccess}
          style={({ pressed }) => [themed.earlyBtn, pressed && { opacity: 0.85 }]}
        >
          <Text style={styles.earlyTxt}>Early access</Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  nav: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(255,255,255,0.18)',
  },
  navRight: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 10,
  },
  brandText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 4,
  },
  signupTxt: {
    color: '#1e293b',
    fontSize: 14,
    fontWeight: '600',
  },
  avatarStack: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 10,
  },
  avatar: {
    width: 26,
    height: 26,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: '#ffffff',
    backgroundColor: '#2a2724',
  },
  joinTxt: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '500',
  },
  tagline: {
    color: '#ffffff',
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    marginTop: spacing.sm,
    paddingHorizontal: spacing.lg,
    maxWidth: 520,
    alignSelf: 'center',
  },
  subTagline: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: spacing.md,
    paddingHorizontal: spacing.lg,
    maxWidth: 520,
    alignSelf: 'center',
  },
  emailInput: {
    flex: 1,
    height: '100%',
    color: '#ffffff',
    fontSize: 15,
    paddingRight: spacing.sm,
  },
  earlyTxt: {
    color: '#1e293b',
    fontSize: 14,
    fontWeight: '600',
  },
});
