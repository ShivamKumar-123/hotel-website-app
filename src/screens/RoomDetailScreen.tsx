import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeInLeft, SlideInUp, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { api } from '../api/client';
import { WaveSeparator } from '../components/WaveSeparator';
import { mediaUrl } from '../config';
import { showAppDialog } from '../context/AppDialogContext';
import { useAuth } from '../context/AuthContext';
import { useLoginModal } from '../context/LoginModalContext';
import type { RoomsStackParamList } from '../navigation/types';
import { radius, spacing, useTheme } from '../theme';
import type { Paginated, Review, RoomDetail } from '../types/api';

type Route = RouteProp<RoomsStackParamList, 'RoomDetail'>;
type Nav = NativeStackNavigationProp<RoomsStackParamList>;

function Chip({ label }: { label: string }) {
  const { colors } = useTheme();
  const s = useMemo(
    () =>
      StyleSheet.create({
        chip: {
          backgroundColor: colors.surface,
          paddingHorizontal: spacing.sm,
          paddingVertical: 6,
          borderRadius: radius.sm,
          borderWidth: 1,
          borderColor: colors.border,
        },
        chipTxt: { color: colors.cream, fontSize: 12, fontWeight: '600' },
      }),
    [colors]
  );
  return (
    <View style={s.chip}>
      <Text style={s.chipTxt}>{label}</Text>
    </View>
  );
}

export function RoomDetailScreen() {
  const { colors } = useTheme();
  const { params } = useRoute<Route>();
  const navigation = useNavigation<Nav>();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { openLoginModal } = useLoginModal();
  const qc = useQueryClient();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        root: { flex: 1, backgroundColor: colors.bg },
        center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.bg },
        hero: { height: 320, width: '100%' },
        heroImg: { ...StyleSheet.absoluteFillObject },
        heroGrad: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 120 },
        back: { position: 'absolute', left: spacing.md, zIndex: 2 },
        backTxt: { color: colors.cream, fontSize: 18, fontWeight: '700' },
        body: { paddingHorizontal: spacing.lg, marginTop: -spacing.xl },
        name: { color: colors.cream, fontSize: 26, fontWeight: '800' },
        priceRow: { flexDirection: 'row', alignItems: 'baseline', marginTop: spacing.sm },
        price: { color: colors.gold, fontSize: 28, fontWeight: '800' },
        per: { color: colors.textMuted, fontSize: 15 },
        meta: { color: colors.textMuted, marginTop: 6, fontSize: 14 },
        chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: spacing.md },
        desc: { color: colors.textMuted, marginTop: spacing.lg, lineHeight: 22, fontSize: 15 },
        amenBlock: { marginTop: spacing.lg },
        blockTitle: { color: colors.cream, fontSize: 18, fontWeight: '800', marginBottom: spacing.sm },
        amenItem: { color: colors.textMuted, marginBottom: 4, fontSize: 14 },
        gallery: { marginTop: spacing.lg },
        gthumb: { width: 120, height: 88, borderRadius: radius.md, marginRight: spacing.sm },
        reviewBlock: { marginTop: spacing.lg },
        muted: { color: colors.textMuted, fontSize: 14 },
        reviewCard: {
          backgroundColor: colors.bgCard,
          padding: spacing.md,
          borderRadius: radius.md,
          marginBottom: spacing.sm,
          borderWidth: 1,
          borderColor: colors.border,
        },
        reviewName: { color: colors.gold, fontWeight: '700' },
        stars: { color: colors.gold, marginVertical: 4 },
        reviewText: { color: colors.cream, lineHeight: 20 },
        writeReview: { marginTop: spacing.lg, marginBottom: spacing.md },
        starPick: { flexDirection: 'row', marginVertical: spacing.sm },
        starBtn: { fontSize: 32, color: colors.border, marginRight: 4 },
        starBtnOn: { color: colors.gold },
        commentInput: {
          backgroundColor: colors.bgCard,
          borderRadius: radius.md,
          borderWidth: 1,
          borderColor: colors.border,
          color: colors.cream,
          padding: spacing.md,
          minHeight: 88,
          textAlignVertical: 'top',
        },
        submitRev: {
          backgroundColor: colors.gold,
          borderRadius: radius.md,
          padding: spacing.md,
          alignItems: 'center',
          marginTop: spacing.md,
        },
        submitRevTxt: { color: colors.onGold, fontWeight: '800' },
        signInHint: {
          marginTop: spacing.md,
          alignSelf: 'flex-start',
          backgroundColor: colors.gold,
          paddingHorizontal: spacing.lg,
          paddingVertical: spacing.sm,
          borderRadius: radius.md,
        },
        signInHintTxt: { color: colors.onGold, fontWeight: '800' },
        cta: {
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          paddingHorizontal: spacing.lg,
          paddingTop: spacing.md,
          borderTopWidth: 1,
          borderTopColor: colors.border,
        },
        bookBtn: {
          backgroundColor: colors.gold,
          paddingVertical: 16,
          borderRadius: radius.lg,
          alignItems: 'center',
        },
        bookBtnTxt: { color: colors.onGold, fontSize: 16, fontWeight: '800', letterSpacing: 0.5 },
      }),
    [colors]
  );

  const { data: room, isLoading } = useQuery({
    queryKey: ['room', params.slug],
    queryFn: async () => {
      const { data } = await api.get<RoomDetail>(`/rooms/${params.slug}/`);
      return data;
    },
  });

  const { data: reviews } = useQuery({
    queryKey: ['reviews', room?.id],
    queryFn: async () => {
      const { data } = await api.get<Paginated<Review>>('/reviews/', {
        params: { room: room!.id, page_size: 50 },
      });
      return data.results ?? [];
    },
    enabled: !!room?.id,
  });

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  const reviewMutation = useMutation({
    mutationFn: async () => {
      await api.post('/reviews/', { room: room!.id, rating, comment });
    },
    onSuccess: () => {
      setComment('');
      qc.invalidateQueries({ queryKey: ['reviews', room?.id] });
      showAppDialog({
        title: 'Thank you',
        message: 'Your review was submitted for moderation.',
        tone: 'success',
      });
    },
    onError: (e: unknown) => {
      const msg =
        e && typeof e === 'object' && 'response' in e
          ? String((e as { response?: { data?: unknown } }).response?.data)
          : 'Could not submit review.';
      showAppDialog({ title: 'Error', message: msg, tone: 'danger' });
    },
  });

  if (isLoading || !room) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.gold} size="large" />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        <Animated.View entering={FadeIn.duration(400)}>
          <View style={styles.hero}>
            <Image source={{ uri: mediaUrl(room.cover_image) }} style={styles.heroImg} contentFit="cover" />
            <LinearGradient colors={['transparent', colors.bg]} style={styles.heroGrad} />
            <Pressable style={[styles.back, { top: insets.top + 8 }]} onPress={() => navigation.goBack()}>
              <Text style={styles.backTxt}>‹ Back</Text>
            </Pressable>
          </View>
        </Animated.View>

        <WaveSeparator colorTop={colors.bg} colorBottom={colors.surface} />

        <Animated.View
          entering={FadeInDown.delay(100).springify().damping(16)}
          style={styles.body}
        >
          <Text style={styles.name}>{room.name}</Text>
          <View style={styles.priceRow}>
            <Text style={styles.price}>₹{Number(room.price_per_night).toLocaleString('en-IN')}</Text>
            <Text style={styles.per}> / night</Text>
          </View>
          <Text style={styles.meta}>
            Up to {room.max_guests} guests · {room.size_sqm} m² · {room.bed_type}
          </Text>
          <View style={styles.chips}>
            {room.has_ac ? <Chip label="AC" /> : null}
            {room.has_balcony ? <Chip label="Balcony" /> : null}
            {room.garden_facing ? <Chip label="Garden view" /> : null}
            <Chip label={room.washroom_type === 'western' ? 'Western bath' : 'Indian bath'} />
          </View>
          <Text style={styles.desc}>{room.description}</Text>

          {room.amenities?.length ? (
            <View style={styles.amenBlock}>
              <WaveSeparator colorTop={colors.bg} colorBottom={colors.bgCard} />
              <View
                style={{
                  padding: spacing.md,
                  paddingTop: spacing.lg,
                  backgroundColor: colors.bgCard,
                  borderRadius: radius.lg,
                  borderWidth: 1,
                  borderColor: colors.border,
                }}
              >
                <Text style={styles.blockTitle}>Amenities</Text>
                {room.amenities.map((a) => (
                  <Text key={a} style={styles.amenItem}>
                    · {a}
                  </Text>
                ))}
              </View>
            </View>
          ) : null}

          {room.gallery?.length ? (
            <View style={styles.gallery}>
              <WaveSeparator
                colorTop={room.amenities?.length ? colors.bgCard : colors.bg}
                colorBottom={colors.bg}
              />
              <View style={{ paddingTop: spacing.md }}>
                <Text style={styles.blockTitle}>Gallery</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  {room.gallery.map((uri, i) => (
                    <Animated.View key={uri + i} entering={ZoomIn.delay(i * 70).springify().damping(15)}>
                      <Image source={{ uri: mediaUrl(uri) }} style={styles.gthumb} contentFit="cover" />
                    </Animated.View>
                  ))}
                </ScrollView>
              </View>
            </View>
          ) : null}

          <View style={styles.reviewBlock}>
            <WaveSeparator colorTop={colors.bg} colorBottom={colors.surface} />
            <View style={{ paddingTop: spacing.md }}>
              <Text style={styles.blockTitle}>Guest reviews</Text>
              {(reviews ?? []).length === 0 ? (
                <Text style={styles.muted}>No published reviews yet for this room.</Text>
              ) : (
                (reviews ?? []).map((r, i) => (
                  <Animated.View
                    key={r.id}
                    entering={FadeInLeft.delay(i * 50).duration(350)}
                    style={styles.reviewCard}
                  >
                    <Text style={styles.reviewName}>{r.user_name}</Text>
                    <Text style={styles.stars}>
                      {'★'.repeat(r.rating)}
                      {'☆'.repeat(5 - r.rating)}
                    </Text>
                    <Text style={styles.reviewText}>{r.comment}</Text>
                  </Animated.View>
                ))
              )}
            </View>
          </View>

          <WaveSeparator colorTop={colors.surface} colorBottom={colors.bg} />

          {user ? (
            <View style={styles.writeReview}>
              <Text style={styles.blockTitle}>Write a review</Text>
              <Text style={styles.muted}>Tap stars to rate</Text>
              <View style={styles.starPick}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <Pressable key={n} onPress={() => setRating(n)}>
                    <Text style={[styles.starBtn, n <= rating && styles.starBtnOn]}>★</Text>
                  </Pressable>
                ))}
              </View>
              <TextInput
                style={styles.commentInput}
                placeholder="Share your experience"
                placeholderTextColor={colors.textMuted}
                value={comment}
                onChangeText={setComment}
                multiline
              />
              <Pressable
                style={styles.submitRev}
                onPress={() => {
                  if (!comment.trim()) {
                    showAppDialog({
                      title: 'Review',
                      message: 'Please enter a short comment.',
                      tone: 'warning',
                    });
                    return;
                  }
                  reviewMutation.mutate();
                }}
                disabled={reviewMutation.isPending}
              >
                <Text style={styles.submitRevTxt}>{reviewMutation.isPending ? 'Sending…' : 'Submit review'}</Text>
              </Pressable>
            </View>
          ) : (
            <View style={styles.writeReview}>
              <Text style={styles.blockTitle}>Write a review</Text>
              <Text style={styles.muted}>Sign in to share your stay with other guests.</Text>
              <Pressable style={styles.signInHint} onPress={() => openLoginModal()}>
                <Text style={styles.signInHintTxt}>Sign in</Text>
              </Pressable>
            </View>
          )}
        </Animated.View>
      </ScrollView>

      <Animated.View
        entering={SlideInUp.springify().damping(16).stiffness(140)}
        style={[styles.cta, { paddingBottom: Math.max(insets.bottom, 16) }]}
      >
        <LinearGradient colors={[colors.bg, colors.bgCard]} style={StyleSheet.absoluteFill} />
        <Pressable
          style={styles.bookBtn}
          onPress={() => {
            if (user) {
              navigation.navigate('BookStay', { slug: room.slug });
            } else {
              openLoginModal({
                onSuccess: () => navigation.navigate('BookStay', { slug: room.slug }),
              });
            }
          }}
        >
          <Text style={styles.bookBtnTxt}>Reserve this room</Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}
