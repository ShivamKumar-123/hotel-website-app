import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NavigationProp } from '@react-navigation/native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useMemo } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { mediaUrl } from '../config';
import type { RootTabParamList } from '../navigation/types';
import { radius, spacing, useTheme } from '../theme';
import type { RoomListItem } from '../types/api';

export function RoomCard({ room, index = 0 }: { room: RoomListItem; index?: number }) {
  const { colors } = useTheme();
  const navigation = useNavigation<NavigationProp<RootTabParamList>>();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        press: { marginBottom: spacing.lg },
        card: {
          backgroundColor: colors.bgCard,
          borderRadius: radius.xl,
          overflow: 'hidden',
          borderWidth: 1,
          borderColor: colors.border,
          ...Platform.select({
            ios: {
              shadowColor: colors.gold,
              shadowOffset: { width: 0, height: 10 },
              shadowOpacity: room.is_featured ? 0.18 : 0.08,
              shadowRadius: 16,
            },
            android: { elevation: room.is_featured ? 8 : 4 },
          }),
        },
        imageWrap: { height: 204, width: '100%' },
        image: { flex: 1 },
        gradient: { ...StyleSheet.absoluteFillObject },
        pricePill: {
          position: 'absolute',
          bottom: spacing.sm,
          right: spacing.sm,
          flexDirection: 'row',
          alignItems: 'baseline',
          backgroundColor: colors.overlay,
          paddingHorizontal: spacing.md,
          paddingVertical: 8,
          borderRadius: 999,
          borderWidth: 1,
          borderColor: colors.gold + '55',
        },
        pricePillMain: { color: colors.gold, fontSize: 17, fontWeight: '800' },
        pricePillSub: { color: colors.cream, fontSize: 11, fontWeight: '600', opacity: 0.85 },
        badge: {
          position: 'absolute',
          top: spacing.sm,
          left: spacing.sm,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 5,
          backgroundColor: colors.gold,
          paddingHorizontal: 10,
          paddingVertical: 6,
          borderRadius: 999,
        },
        badgeText: { color: colors.onGold, fontSize: 11, fontWeight: '800', letterSpacing: 0.4 },
        body: { padding: spacing.lg },
        nameRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.sm },
        name: { color: colors.cream, fontSize: 19, fontWeight: '800', letterSpacing: -0.35, flex: 1, marginRight: spacing.sm },
        chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: spacing.md },
        chip: {
          flexDirection: 'row',
          alignItems: 'center',
          gap: 5,
          backgroundColor: colors.surface,
          paddingHorizontal: 10,
          paddingVertical: 6,
          borderRadius: radius.md,
          borderWidth: 1,
          borderColor: colors.border,
        },
        chipTxt: { color: colors.textMuted, fontSize: 12, fontWeight: '600' },
        footerRow: {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingTop: spacing.md,
          borderTopWidth: StyleSheet.hairlineWidth,
          borderTopColor: colors.border,
        },
        explore: { flexDirection: 'row', alignItems: 'center', gap: 4 },
        exploreTxt: { color: colors.gold, fontSize: 14, fontWeight: '800' },
      }),
    [colors, room.is_featured]
  );

  const openRoom = () => {
    navigation.navigate('Explore', {
      screen: 'RoomDetail',
      params: { slug: room.slug },
    });
  };

  return (
    <Animated.View
      entering={FadeInDown.delay(index * 60).springify().damping(18).stiffness(120)}
      style={styles.press}
    >
      <Pressable
        onPress={openRoom}
        style={({ pressed }) => [pressed && { transform: [{ scale: 0.985 }], opacity: 0.97 }]}
      >
        <View style={styles.card}>
          <View style={styles.imageWrap}>
            <Image source={{ uri: mediaUrl(room.cover_image) }} style={styles.image} contentFit="cover" />
            <LinearGradient colors={['transparent', 'transparent', colors.overlay]} locations={[0, 0.45, 1]} style={styles.gradient} />
            {room.is_featured ? (
              <View style={styles.badge}>
                <Ionicons name="sparkles" size={13} color={colors.onGold} />
                <Text style={styles.badgeText}>FEATURED</Text>
              </View>
            ) : null}
            <View style={styles.pricePill} pointerEvents="none">
              <Text style={styles.pricePillMain}>₹{Number(room.price_per_night).toLocaleString('en-IN')}</Text>
              <Text style={styles.pricePillSub}> / night</Text>
            </View>
          </View>
          <View style={styles.body}>
            <View style={styles.nameRow}>
              <Text style={styles.name} numberOfLines={2}>
                {room.name}
              </Text>
            </View>
            <View style={styles.chipRow}>
              <View style={styles.chip}>
                <Ionicons name="people-outline" size={14} color={colors.gold} />
                <Text style={styles.chipTxt}>{room.max_guests} guests</Text>
              </View>
              <View style={styles.chip}>
                <Ionicons name="bed-outline" size={14} color={colors.gold} />
                <Text style={styles.chipTxt} numberOfLines={1}>
                  {room.bed_type}
                </Text>
              </View>
            </View>
            <View style={styles.footerRow}>
              <View style={styles.explore}>
                <Text style={styles.exploreTxt}>View suite</Text>
                <Ionicons name="chevron-forward" size={18} color={colors.gold} />
              </View>
            </View>
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}
