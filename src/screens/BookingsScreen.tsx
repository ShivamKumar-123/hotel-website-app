import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useMemo } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { api } from '../api/client';
import { WaveSeparator } from '../components/WaveSeparator';
import { useAuth } from '../context/AuthContext';
import { useLoginModal } from '../context/LoginModalContext';
import { radius, spacing, useTheme, type ThemeColors } from '../theme';
import type { Booking, Paginated } from '../types/api';

export function BookingsScreen() {
  const { colors } = useTheme();
  const { user, ready } = useAuth();
  const { openLoginModal } = useLoginModal();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        safe: { flex: 1, backgroundColor: colors.bg },
        center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.bg },
        headPad: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm },
        kickerRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: spacing.sm },
        kickerDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.gold },
        kicker: { color: colors.gold, fontSize: 11, fontWeight: '800', letterSpacing: 3 },
        title: { color: colors.cream, fontSize: 30, fontWeight: '800', letterSpacing: -0.8 },
        sub: {
          color: colors.textMuted,
          marginTop: 6,
          marginBottom: spacing.md,
          fontSize: 15,
          lineHeight: 22,
          maxWidth: 340,
        },
        list: {
          paddingBottom: 120,
          backgroundColor: colors.bgCard,
          paddingHorizontal: spacing.md,
          paddingTop: spacing.md,
        },
        card: {
          backgroundColor: colors.bgCard,
          borderRadius: radius.xl,
          padding: spacing.lg,
          marginBottom: spacing.md,
          borderWidth: 1,
          borderColor: colors.border,
          overflow: 'hidden',
          ...Platform.select({
            ios: {
              shadowColor: colors.gold,
              shadowOffset: { width: 0, height: 8 },
              shadowOpacity: 0.1,
              shadowRadius: 16,
            },
            android: { elevation: 5 },
          }),
        },
        cardAccent: {
          position: 'absolute',
          left: 0,
          top: 0,
          bottom: 0,
          width: 4,
          backgroundColor: colors.gold,
          opacity: 0.9,
        },
        cardInner: { paddingLeft: spacing.sm },
        room: { color: colors.cream, fontSize: 19, fontWeight: '800', letterSpacing: -0.3 },
        dateRow: {
          flexDirection: 'row',
          alignItems: 'center',
          gap: 8,
          marginTop: spacing.md,
          backgroundColor: colors.surface,
          alignSelf: 'flex-start',
          paddingHorizontal: spacing.md,
          paddingVertical: 10,
          borderRadius: radius.md,
          borderWidth: 1,
          borderColor: colors.border,
        },
        dates: { color: colors.textMuted, fontSize: 14, fontWeight: '600' },
        row: {
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginTop: spacing.lg,
        },
        pill: { paddingHorizontal: spacing.md, paddingVertical: 8, borderRadius: 999 },
        pillTxt: { fontWeight: '800', textTransform: 'capitalize', fontSize: 12, letterSpacing: 0.3 },
        price: { color: colors.gold, fontWeight: '800', fontSize: 20, letterSpacing: -0.3 },
        priceLbl: { color: colors.textMuted, fontSize: 11, fontWeight: '600', marginTop: 2 },
        emptyWrap: { alignItems: 'center', paddingVertical: spacing.xl * 2 },
        emptyIcon: {
          width: 72,
          height: 72,
          borderRadius: 36,
          backgroundColor: colors.surface,
          alignItems: 'center',
          justifyContent: 'center',
          borderWidth: 1,
          borderColor: colors.border,
          marginBottom: spacing.md,
        },
        emptyTitle: { color: colors.cream, fontSize: 18, fontWeight: '800' },
        empty: {
          color: colors.textMuted,
          textAlign: 'center',
          marginTop: spacing.sm,
          lineHeight: 22,
          paddingHorizontal: spacing.lg,
        },
        guestWrap: { paddingHorizontal: spacing.md, marginTop: spacing.md },
        guestBox: {
          backgroundColor: colors.bgCard,
          padding: spacing.xl,
          borderRadius: radius.xl,
          borderWidth: 1,
          borderColor: colors.border,
          overflow: 'hidden',
          ...Platform.select({
            ios: {
              shadowColor: colors.gold,
              shadowOffset: { width: 0, height: 12 },
              shadowOpacity: 0.12,
              shadowRadius: 20,
            },
            android: { elevation: 6 },
          }),
        },
        guestIconWrap: {
          width: 56,
          height: 56,
          borderRadius: 28,
          backgroundColor: colors.surface,
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: spacing.md,
          borderWidth: 1,
          borderColor: colors.border,
        },
        guestTitle: { color: colors.cream, fontSize: 22, fontWeight: '800', letterSpacing: -0.3 },
        guestSub: { color: colors.textMuted, marginTop: 8, marginBottom: spacing.lg, lineHeight: 22, fontSize: 15 },
        primary: { borderRadius: radius.lg, overflow: 'hidden' },
        primaryInner: { paddingVertical: spacing.md + 2, alignItems: 'center' },
        primaryTxt: { color: colors.onGold, fontWeight: '800', fontSize: 16 },
        fab: {
          position: 'absolute',
          right: spacing.lg,
          bottom: spacing.lg,
          borderRadius: 999,
          overflow: 'hidden',
          ...Platform.select({
            ios: {
              shadowColor: colors.gold,
              shadowOffset: { width: 0, height: 8 },
              shadowOpacity: 0.35,
              shadowRadius: 12,
            },
            android: { elevation: 10 },
          }),
        },
        fabInner: {
          flexDirection: 'row',
          alignItems: 'center',
          gap: 8,
          paddingHorizontal: spacing.lg,
          paddingVertical: 14,
        },
        fabTxt: { color: colors.onGold, fontWeight: '800', fontSize: 15 },
      }),
    [colors]
  );

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['bookings'],
    queryFn: async () => {
      const { data: res } = await api.get<Paginated<Booking>>('/bookings/', { params: { page_size: 40 } });
      return res.results;
    },
    enabled: !!user,
  });

  if (!ready) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.gold} />
      </View>
    );
  }

  if (!user) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <WaveSeparator colorTop={colors.bg} colorBottom={colors.surface} />
        <View style={styles.guestWrap}>
          <Animated.View entering={ZoomIn.springify().damping(14)} style={styles.guestBox}>
            <LinearGradient
              colors={[colors.gold + '18', 'transparent']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFillObject}
            />
            <View style={styles.guestIconWrap}>
              <Ionicons name="calendar-outline" size={26} color={colors.gold} />
            </View>
            <Text style={styles.guestTitle}>Your reservations</Text>
            <Text style={styles.guestSub}>Sign in once to see every stay, receipt, and status update in one place.</Text>
            <Pressable style={styles.primary} onPress={() => openLoginModal()}>
              <LinearGradient
                colors={[colors.gold, colors.goldMuted]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.primaryInner}
              >
                <Text style={styles.primaryTxt}>Sign in</Text>
              </LinearGradient>
            </Pressable>
          </Animated.View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.headPad}>
        <View style={styles.kickerRow}>
          <View style={styles.kickerDot} />
          <Text style={styles.kicker}>ITINERARY</Text>
        </View>
        <Text style={styles.title}>My bookings</Text>
        <Text style={styles.sub}>Live status from the hotel — pull down anytime to refresh.</Text>
      </View>
      <WaveSeparator colorTop={colors.bg} colorBottom={colors.bgCard} />
      {isLoading ? (
        <ActivityIndicator color={colors.gold} style={{ marginTop: spacing.lg }} />
      ) : (
        <ScrollView
          refreshControl={
            <RefreshControl refreshing={isRefetching} onRefresh={() => refetch()} tintColor={colors.gold} />
          }
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        >
          {(data ?? []).map((b, i) => {
            const st = statusStyle(b.status, colors);
            return (
            <Animated.View
              key={b.id}
              entering={FadeInDown.delay(i * 55).springify().damping(16)}
              style={styles.card}
            >
              <View style={styles.cardAccent} />
              <View style={styles.cardInner}>
                <Text style={styles.room}>{b.room_name}</Text>
                <View style={styles.dateRow}>
                  <Ionicons name="calendar" size={18} color={colors.gold} />
                  <Text style={styles.dates}>
                    {b.check_in} → {b.check_out}
                  </Text>
                </View>
                <View style={styles.row}>
                  <View style={[styles.pill, st.box]}>
                    <Text style={[styles.pillTxt, { color: st.foreground }]}>
                      {b.status}
                    </Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={styles.price}>₹{Number(b.total_price).toLocaleString('en-IN')}</Text>
                    <Text style={styles.priceLbl}>Total</Text>
                  </View>
                </View>
              </View>
            </Animated.View>
            );
          })}
          {data?.length === 0 ? (
            <View style={styles.emptyWrap}>
              <View style={styles.emptyIcon}>
                <Ionicons name="ticket-outline" size={30} color={colors.goldMuted} />
              </View>
              <Text style={styles.emptyTitle}>No bookings yet</Text>
              <Text style={styles.empty}>Browse suites from the Rooms tab and lock in your first Aurum stay.</Text>
            </View>
          ) : null}
        </ScrollView>
      )}
      <Pressable style={styles.fab} onPress={() => refetch()} android_ripple={{ color: '#ffffff33' }}>
        <LinearGradient
          colors={[colors.gold, colors.goldMuted]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.fabInner}
        >
          <Ionicons name="refresh" size={20} color={colors.onGold} />
          <Text style={styles.fabTxt}>Refresh</Text>
        </LinearGradient>
      </Pressable>
    </SafeAreaView>
  );
}

function statusStyle(status: string, colors: ThemeColors) {
  if (status === 'confirmed')
    return { box: { backgroundColor: `${colors.success}44` }, foreground: colors.success };
  if (status === 'cancelled')
    return { box: { backgroundColor: `${colors.danger}44` }, foreground: colors.danger };
  return { box: { backgroundColor: `${colors.gold}40` }, foreground: colors.gold };
}
