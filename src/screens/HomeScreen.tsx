import { useNavigation } from '@react-navigation/native';
import type { NavigationProp } from '@react-navigation/native';
import { useQuery } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useMemo, useState } from 'react';
import {
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import Animated, { FadeIn, FadeInLeft } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { api } from '../api/client';
import { HOTEL_STOCK_IMAGE_LIST } from '../constants/hotelStockImages';
import { ExpandingGalleryStrip } from '../components/ExpandingGalleryStrip';
import { HeroSection } from '../components/HeroSection';
import { HomeHotelGallery } from '../components/HomeHotelGallery';
import { HomeMarqueeSection } from '../components/HomeMarqueeSection';
import { WaveSeparator } from '../components/WaveSeparator';
import { mediaUrl } from '../config';
import type { RootTabParamList } from '../navigation/types';
import { RoomCard } from '../components/RoomCard';
import { radius, spacing, useTheme } from '../theme';
import type { HomeContent, Paginated, RoomListItem } from '../types/api';

const HERO_HEIGHT = 300;
const HERO_PEEK = 18;

export function HomeScreen() {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const navigation = useNavigation<NavigationProp<RootTabParamList>>();
  const [heroIndex, setHeroIndex] = useState(0);
  const heroSlideW = width - HERO_PEEK * 2;

  const styles = useMemo(
    () =>
      StyleSheet.create({
        safe: { flex: 1, backgroundColor: colors.bg },
        listPad: { paddingHorizontal: spacing.md, paddingBottom: spacing.xl },
        heroWrap: {
          position: 'relative',
          backgroundColor: colors.bgCard,
          paddingTop: spacing.md,
          paddingBottom: spacing.md,
          borderBottomLeftRadius: radius.xl,
          borderBottomRightRadius: radius.xl,
        },
        heroCounterWrap: {
          position: 'absolute',
          top: spacing.md + 8,
          right: HERO_PEEK + spacing.xs + spacing.sm,
          zIndex: 4,
        },
        heroSlide: { width: heroSlideW, height: HERO_HEIGHT + 16, justifyContent: 'center' },
        heroImage: { ...StyleSheet.absoluteFillObject },
        heroGrad: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 160 },
        heroInner: {
          height: HERO_HEIGHT,
          marginHorizontal: spacing.xs,
          borderRadius: radius.xl,
          overflow: 'hidden',
          borderWidth: 1,
          borderColor: colors.border,
          ...Platform.select({
            ios: {
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 16 },
              shadowOpacity: 0.35,
              shadowRadius: 20,
            },
            android: { elevation: 12 },
          }),
        },
        heroCounter: {
          paddingHorizontal: spacing.md,
          paddingVertical: 7,
          borderRadius: 999,
          backgroundColor: colors.overlay,
          borderWidth: 1,
          borderColor: colors.border,
        },
        heroCounterTxt: { color: colors.cream, fontSize: 12, fontWeight: '800' },
        heroTextBox: { position: 'absolute', left: spacing.lg, right: spacing.lg, bottom: spacing.lg },
        heroTitle: {
          color: colors.cream,
          fontSize: 24,
          fontWeight: '800',
          letterSpacing: -0.3,
          textShadowColor: 'rgba(0,0,0,0.45)',
          textShadowOffset: { width: 0, height: 1 },
          textShadowRadius: 8,
        },
        heroSub: {
          color: 'rgba(244,239,230,0.88)',
          marginTop: 6,
          fontSize: 15,
          lineHeight: 21,
          textShadowColor: 'rgba(0,0,0,0.35)',
          textShadowOffset: { width: 0, height: 1 },
          textShadowRadius: 6,
        },
        swipeHint: {
          alignSelf: 'center',
          marginTop: spacing.sm,
          color: colors.textMuted,
          fontSize: 12,
          fontWeight: '600',
          letterSpacing: 0.4,
        },
        dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: spacing.md },
        dot: { height: 6, borderRadius: 3, backgroundColor: colors.gold },
        fallbackHero: {
          height: HERO_HEIGHT - 8,
          marginHorizontal: spacing.md,
          borderRadius: radius.xl,
          padding: spacing.lg,
          justifyContent: 'flex-end',
          overflow: 'hidden',
          borderWidth: 1,
          borderColor: colors.border,
        },
        fallbackTitle: { color: colors.cream, fontSize: 24, fontWeight: '800', zIndex: 1, letterSpacing: -0.3 },
        fallbackSub: { color: colors.textMuted, marginTop: 8, fontSize: 15, lineHeight: 22, zIndex: 1 },
        sectionBlock: {
          paddingHorizontal: spacing.md,
          paddingTop: spacing.xl,
          paddingBottom: spacing.sm,
        },
        sectionRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
        accentBar: {
          width: 4,
          height: 44,
          borderRadius: 2,
          backgroundColor: colors.gold,
          marginTop: 4,
        },
        sectionTitleWrap: { flex: 1 },
        sectionTitle: { color: colors.cream, fontSize: 22, fontWeight: '800', letterSpacing: -0.4 },
        sectionSubtitle: { color: colors.textMuted, fontSize: 14, marginTop: 4, lineHeight: 20 },
        seeAllBtn: {
          paddingHorizontal: spacing.md,
          paddingVertical: spacing.sm,
          borderRadius: 999,
          borderWidth: 1.5,
          borderColor: colors.gold,
          backgroundColor: colors.surface + 'AA',
        },
        seeAllTxt: { color: colors.gold, fontSize: 13, fontWeight: '800' },
        footerCta: {
          marginHorizontal: spacing.md,
          marginTop: spacing.lg,
          marginBottom: spacing.xl,
          borderRadius: radius.xl,
          overflow: 'hidden',
          borderWidth: 1,
          borderColor: colors.border,
          ...Platform.select({
            ios: {
              shadowColor: colors.gold,
              shadowOffset: { width: 0, height: 8 },
              shadowOpacity: 0.12,
              shadowRadius: 16,
            },
            android: { elevation: 6 },
          }),
        },
        footerCtaInner: { padding: spacing.lg },
        footerCtaKicker: { color: colors.gold, fontSize: 11, fontWeight: '800', letterSpacing: 2 },
        footerCtaTitle: { color: colors.cream, fontSize: 20, fontWeight: '800', marginTop: spacing.sm },
        footerCtaSub: { color: colors.textMuted, fontSize: 14, marginTop: 6, lineHeight: 20 },
        footerCtaArrow: { color: colors.gold, fontSize: 28, fontWeight: '300', marginTop: spacing.md },
      }),
    [colors, width, heroSlideW]
  );

  const { data: home } = useQuery({
    queryKey: ['home-content'],
    queryFn: async () => {
      const { data } = await api.get<HomeContent>('/home-content/');
      return data;
    },
  });

  const { data: featured } = useQuery({
    queryKey: ['rooms-featured'],
    queryFn: async () => {
      const { data } = await api.get<Paginated<RoomListItem>>('/rooms/', {
        params: { featured: true, page_size: 8 },
      });
      return data.results;
    },
  });

  const slides = home?.hero_carousel?.length ? home.hero_carousel : null;

  const stripData = useMemo(() => {
    const fallbackUrls = [...HOTEL_STOCK_IMAGE_LIST];

    const pairs: { src: string; caption?: string }[] = [];
    for (const g of home?.home_gallery ?? []) pairs.push({ src: g.src, caption: g.caption });
    for (const s of home?.hero_carousel ?? []) pairs.push({ src: s.image, caption: s.title });
    for (const r of featured ?? []) pairs.push({ src: r.cover_image, caption: r.name });

    const seen = new Set<string>();
    const deduped = pairs.filter((p) => {
      if (!p.src || seen.has(p.src)) return false;
      seen.add(p.src);
      return true;
    });

    const picked = deduped.length > 0 ? deduped : fallbackUrls.map((u) => ({ src: u, caption: undefined }));
    const resolved = picked
      .map((p) => ({ uri: mediaUrl(p.src), caption: p.caption ?? '' }))
      .filter((p) => !!p.uri)
      .slice(0, 12);
    return {
      images: resolved.map((p) => p.uri),
      captions: resolved.map((p) => p.caption),
    };
  }, [home?.home_gallery, home?.hero_carousel, featured]);

  const onHeroScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const x = e.nativeEvent.contentOffset.x;
    setHeroIndex(Math.round(x / heroSlideW));
  };

  return (
    <SafeAreaView style={styles.safe} edges={[]}>
      <FlatList
        data={featured ?? []}
        keyExtractor={(item) => String(item.id)}
        ListHeaderComponent={
          <>
            <HeroSection />

            <WaveSeparator colorTop={colors.heroBg} colorBottom={colors.bgCard} />

            <View style={{ backgroundColor: colors.bgCard }}>
              <ExpandingGalleryStrip
                images={stripData.images}
                captions={stripData.captions}
                title="Our latest suites & spaces"
                subtitle="A visual collection of recent interiors — tap any photo to open it wide."
              />
            </View>

            {slides && slides.length > 0 ? (
              <View style={styles.heroWrap}>
                <FlatList
                  data={slides}
                  horizontal
                  snapToInterval={heroSlideW}
                  decelerationRate="fast"
                  contentContainerStyle={{ paddingHorizontal: HERO_PEEK }}
                  showsHorizontalScrollIndicator={false}
                  keyExtractor={(item) => item.id}
                  onScroll={onHeroScroll}
                  scrollEventThrottle={16}
                  renderItem={({ item, index }) => (
                    <Pressable
                      onPress={() =>
                        navigation.navigate('Explore', {
                          screen: 'RoomsList',
                          params: undefined,
                        })
                      }
                      style={{ width: heroSlideW }}
                    >
                      <Animated.View entering={FadeIn.duration(480).delay(index * 70)}>
                        <View style={styles.heroSlide}>
                          <View style={styles.heroInner}>
                            <Image
                              source={{ uri: mediaUrl(item.image) }}
                              style={[styles.heroImage, { borderRadius: radius.xl }]}
                              contentFit="cover"
                            />
                            <LinearGradient
                              colors={['transparent', 'transparent', colors.heroFade]}
                              locations={[0, 0.35, 1]}
                              style={styles.heroGrad}
                            />
                            <View style={styles.heroTextBox}>
                              <Text style={styles.heroTitle}>{item.title}</Text>
                              {item.subtitle ? <Text style={styles.heroSub}>{item.subtitle}</Text> : null}
                            </View>
                          </View>
                        </View>
                      </Animated.View>
                    </Pressable>
                  )}
                />
                {slides.length > 1 ? (
                  <View style={styles.heroCounterWrap} pointerEvents="none">
                    <View style={styles.heroCounter}>
                      <Text style={styles.heroCounterTxt}>
                        {heroIndex + 1} / {slides.length}
                      </Text>
                    </View>
                  </View>
                ) : null}
                {slides.length > 1 ? (
                  <Text style={styles.swipeHint}>Swipe for more</Text>
                ) : null}
                <View style={styles.dots}>
                  {slides.map((_, i) => (
                    <View
                      key={i}
                      style={[
                        styles.dot,
                        {
                          width: heroIndex === i ? 28 : 7,
                          opacity: heroIndex === i ? 1 : 0.35,
                          borderRadius: heroIndex === i ? 4 : 3,
                        },
                      ]}
                    />
                  ))}
                </View>
              </View>
            ) : (
              <View style={[styles.heroWrap, { paddingBottom: spacing.lg }]}>
                <Animated.View entering={FadeIn.duration(400)} style={styles.fallbackHero}>
                  <LinearGradient
                    colors={[colors.heroAccent, colors.surface, colors.bgCard]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={StyleSheet.absoluteFill}
                  />
                  <Text style={styles.fallbackTitle}>Luxury stays in the heart of the city</Text>
                  <Text style={styles.fallbackSub}>Browse curated suites and reserve in minutes.</Text>
                </Animated.View>
              </View>
            )}

            <WaveSeparator colorTop={colors.bgCard} colorBottom={colors.bg} />

            <HomeMarqueeSection />

            <HomeHotelGallery gallery={home?.home_gallery ?? []} heroFallback={slides} />

            <WaveSeparator colorTop={colors.bg} colorBottom={colors.bgCard} />

            <Animated.View
              entering={FadeInLeft.delay(160).springify().damping(17)}
              style={styles.sectionBlock}
            >
              <View style={styles.sectionRow}>
                <View style={styles.accentBar} />
                <View style={styles.sectionTitleWrap}>
                  <Text style={styles.sectionTitle}>Featured rooms</Text>
                  <Text style={styles.sectionSubtitle}>Hand-picked spaces with the best value this season.</Text>
                </View>
                <Pressable
                  style={styles.seeAllBtn}
                  onPress={() => navigation.navigate('Explore', { screen: 'RoomsList' })}
                >
                  <Text style={styles.seeAllTxt}>See all</Text>
                </Pressable>
              </View>
            </Animated.View>

            <View style={{ height: spacing.sm, backgroundColor: colors.bgCard }} />
          </>
        }
        ListFooterComponent={
          <Pressable
            onPress={() => navigation.navigate('Explore', { screen: 'RoomsList' })}
            style={styles.footerCta}
          >
            <LinearGradient
              colors={[colors.surface, colors.bgCard]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.footerCtaInner}
            >
              <Text style={styles.footerCtaKicker}>EXPLORE</Text>
              <Text style={styles.footerCtaTitle}>Every suite & room</Text>
              <Text style={styles.footerCtaSub}>Compare layouts, amenities, and nightly rates in one place.</Text>
              <Text style={styles.footerCtaArrow}>→</Text>
            </LinearGradient>
          </Pressable>
        }
        renderItem={({ item, index }) => <RoomCard room={item} index={index} />}
        contentContainerStyle={[styles.listPad, { backgroundColor: colors.bgCard }]}
        style={{ backgroundColor: colors.bg }}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}
