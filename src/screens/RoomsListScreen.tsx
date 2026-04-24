import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NavigationProp } from '@react-navigation/native';
import { useQuery } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { api } from '../api/client';
import { RoomCard } from '../components/RoomCard';
import { RoomFiltersSheet, countActiveFilters, type RoomFilters } from '../components/RoomFiltersSheet';
import { WaveSeparator } from '../components/WaveSeparator';
import type { RootTabParamList } from '../navigation/types';
import { radius, spacing, useTheme } from '../theme';
import type { Paginated, RoomListItem } from '../types/api';

function buildQueryParams(search: string, f: RoomFilters) {
  const params: Record<string, string | number | undefined> = {
    search: search.trim() || undefined,
    page_size: 48,
    ordering: f.ordering ?? '-is_featured,name',
  };
  if (f.guests != null) params.guests = f.guests;
  if (f.minPrice != null) params.min_price = f.minPrice;
  if (f.maxPrice != null) params.max_price = f.maxPrice;
  if (f.hasAc) params.has_ac = 'true';
  if (f.hasBalcony) params.has_balcony = 'true';
  if (f.gardenFacing) params.garden_facing = 'true';
  if (f.washroomType) params.washroom_type = f.washroomType;
  return params;
}

export function RoomsListScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation<NavigationProp<RootTabParamList>>();
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState<RoomFilters>({});
  const [sheetOpen, setSheetOpen] = useState(false);

  const activeCount = useMemo(() => countActiveFilters(filters), [filters]);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        safe: { flex: 1, backgroundColor: colors.bg },
        headerGlow: {
          marginHorizontal: spacing.md,
          borderRadius: radius.xl,
          overflow: 'hidden',
          marginBottom: spacing.sm,
          ...Platform.select({
            ios: {
              shadowColor: colors.gold,
              shadowOffset: { width: 0, height: 12 },
              shadowOpacity: 0.12,
              shadowRadius: 24,
            },
            android: { elevation: 6 },
          }),
        },
        headerGrad: { ...StyleSheet.absoluteFillObject },
        top: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.lg },
        kickerRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: spacing.sm },
        kickerDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.gold },
        kicker: {
          color: colors.gold,
          fontSize: 11,
          fontWeight: '800',
          letterSpacing: 3,
        },
        title: { color: colors.cream, fontSize: 30, fontWeight: '800', letterSpacing: -0.8 },
        sub: {
          color: colors.textMuted,
          marginTop: 6,
          fontSize: 15,
          lineHeight: 22,
          maxWidth: 320,
        },
        countLine: {
          marginTop: spacing.md,
          alignSelf: 'flex-start',
          backgroundColor: colors.surface + 'CC',
          paddingHorizontal: spacing.md,
          paddingVertical: 6,
          borderRadius: 999,
          borderWidth: 1,
          borderColor: colors.border,
        },
        countTxt: { color: colors.goldMuted, fontSize: 12, fontWeight: '700' },
        searchRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: spacing.lg },
        searchShell: {
          flex: 1,
          flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: colors.bgCard,
          borderRadius: 999,
          borderWidth: 1,
          borderColor: colors.border,
          paddingLeft: spacing.md,
          paddingRight: 4,
          minHeight: 52,
        },
        searchIcon: { marginRight: 4 },
        input: {
          flex: 1,
          paddingVertical: 12,
          color: colors.cream,
          fontSize: 16,
        },
        iconBtn: {
          width: 52,
          height: 52,
          borderRadius: 26,
          backgroundColor: colors.bgCard,
          borderWidth: 1,
          borderColor: colors.border,
          alignItems: 'center',
          justifyContent: 'center',
        },
        iconBtnActive: {
          borderColor: colors.gold,
          backgroundColor: colors.gold + '18',
          borderWidth: 1.5,
        },
        badge: {
          position: 'absolute',
          top: -2,
          right: -2,
          minWidth: 20,
          height: 20,
          borderRadius: 10,
          backgroundColor: colors.gold,
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: 5,
          borderWidth: 2,
          borderColor: colors.bgCard,
        },
        badgeTxt: { color: colors.onGold, fontSize: 10, fontWeight: '800' },
        go: {
          width: 52,
          height: 52,
          borderRadius: 26,
          overflow: 'hidden',
          alignItems: 'center',
          justifyContent: 'center',
        },
        activeRow: {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginTop: spacing.md,
          paddingTop: spacing.sm,
          borderTopWidth: StyleSheet.hairlineWidth,
          borderTopColor: colors.border,
        },
        activeTxt: { color: colors.textMuted, fontSize: 13, fontWeight: '600' },
        clearTxt: { color: colors.gold, fontSize: 13, fontWeight: '800' },
        homeLink: {
          marginTop: spacing.md,
          flexDirection: 'row',
          alignItems: 'center',
          alignSelf: 'flex-start',
          gap: 4,
          paddingVertical: 4,
        },
        homeLinkTxt: { color: colors.gold, fontSize: 14, fontWeight: '700' },
        list: {
          paddingHorizontal: spacing.md,
          paddingTop: spacing.md,
          paddingBottom: spacing.xl * 2,
          backgroundColor: colors.bgCard,
        },
        emptyWrap: { alignItems: 'center', paddingVertical: spacing.xl * 2, paddingHorizontal: spacing.lg },
        emptyIcon: {
          width: 72,
          height: 72,
          borderRadius: 36,
          backgroundColor: colors.surface,
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: spacing.md,
          borderWidth: 1,
          borderColor: colors.border,
        },
        emptyTitle: { color: colors.cream, fontSize: 18, fontWeight: '800' },
        empty: { color: colors.textMuted, textAlign: 'center', marginTop: spacing.sm, lineHeight: 22 },
      }),
    [colors]
  );

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['rooms', search, filters],
    queryFn: async () => {
      const { data: res } = await api.get<Paginated<RoomListItem>>('/rooms/', {
        params: buildQueryParams(search, filters),
      });
      return res;
    },
  });

  const resultCount = data?.results?.length;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.headerGlow}>
        <LinearGradient
          colors={[colors.gold + '2A', colors.gold + '08', colors.bg]}
          locations={[0, 0.35, 1]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.headerGrad}
        />
        <Animated.View entering={FadeInDown.springify().damping(16)} style={styles.top}>
          <View style={styles.kickerRow}>
            <View style={styles.kickerDot} />
            <Text style={styles.kicker}>COLLECTION</Text>
          </View>
          <Text style={styles.title}>Suites & rooms</Text>
          <Text style={styles.sub}>Refined comfort, transparent pricing — find your stay in seconds.</Text>
          {!isLoading && resultCount != null ? (
            <View style={styles.countLine}>
              <Text style={styles.countTxt}>
                {resultCount} {resultCount === 1 ? 'space' : 'spaces'} available
              </Text>
            </View>
          ) : null}
          <View style={styles.searchRow}>
            <View style={styles.searchShell}>
              <Ionicons name="search" size={20} color={colors.goldMuted} style={styles.searchIcon} />
              <TextInput
                placeholder="Search name, style…"
                placeholderTextColor={colors.textMuted}
                value={search}
                onChangeText={setSearch}
                onSubmitEditing={() => refetch()}
                style={styles.input}
                returnKeyType="search"
              />
            </View>
            <Pressable
              onPress={() => setSheetOpen(true)}
              style={[styles.iconBtn, activeCount > 0 && styles.iconBtnActive]}
            >
              <Ionicons name="options-outline" size={22} color={activeCount > 0 ? colors.gold : colors.cream} />
              {activeCount > 0 ? (
                <View style={styles.badge}>
                  <Text style={styles.badgeTxt}>{activeCount}</Text>
                </View>
              ) : null}
            </Pressable>
            <Pressable onPress={() => refetch()} style={styles.go}>
              <LinearGradient
                colors={[colors.gold, colors.goldMuted]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{ width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' }}
              >
                <Ionicons name="arrow-forward" size={22} color={colors.onGold} />
              </LinearGradient>
            </Pressable>
          </View>
          {activeCount > 0 ? (
            <View style={styles.activeRow}>
              <Text style={styles.activeTxt}>
                {activeCount} filter{activeCount > 1 ? 's' : ''} active
              </Text>
              <Pressable onPress={() => setFilters({})} hitSlop={8}>
                <Text style={styles.clearTxt}>Clear all</Text>
              </Pressable>
            </View>
          ) : null}
          <Pressable onPress={() => navigation.getParent()?.navigate('Home')} style={styles.homeLink}>
            <Text style={styles.homeLinkTxt}>Hotel home</Text>
            <Ionicons name="chevron-forward" size={16} color={colors.gold} />
          </Pressable>
        </Animated.View>
      </View>

      <WaveSeparator colorTop={colors.bg} colorBottom={colors.bgCard} />

      {isLoading ? (
        <ActivityIndicator color={colors.gold} style={{ marginTop: spacing.xl }} />
      ) : (
        <FlatList
          data={data?.results ?? []}
          keyExtractor={(item) => String(item.id)}
          refreshing={isRefetching}
          onRefresh={() => refetch()}
          renderItem={({ item, index }) => <RoomCard room={item} index={index} />}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <View style={styles.emptyWrap}>
              <View style={styles.emptyIcon}>
                <Ionicons name="bed-outline" size={32} color={colors.goldMuted} />
              </View>
              <Text style={styles.emptyTitle}>No matches</Text>
              <Text style={styles.empty}>Try another search or relax your filters to see more suites.</Text>
            </View>
          }
          showsVerticalScrollIndicator={false}
        />
      )}

      <RoomFiltersSheet
        visible={sheetOpen}
        initial={filters}
        onClose={() => setSheetOpen(false)}
        onApply={(f) => {
          setFilters(f);
          setSheetOpen(false);
        }}
      />
    </SafeAreaView>
  );
}
