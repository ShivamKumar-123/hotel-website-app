import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useMemo, useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import Animated, { FadeIn, FadeInDown, ZoomIn } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { mediaUrl } from '../config';
import { radius, spacing, useTheme } from '../theme';
import type { GalleryItem, HeroSlide } from '../types/api';

type Props = {
  gallery: GalleryItem[];
  heroFallback: HeroSlide[] | null;
};

function galleryColumns(_width: number) {
  // Fixed 2-column grid — all photos arranged 2×2 at every breakpoint.
  return 2;
}

function horizontalPad(width: number) {
  if (width < 360) return spacing.sm;
  if (width >= 840) return spacing.xl;
  return spacing.md;
}

function carouselHeight(width: number) {
  const h = Math.round(width * 0.56);
  return Math.min(Math.max(h, 188), 340);
}

export function HomeHotelGallery({ gallery, heroFallback }: Props) {
  const { colors } = useTheme();
  const { width: winW } = useWindowDimensions();
  const [lightboxUri, setLightboxUri] = useState<string | null>(null);

  const pad = useMemo(() => horizontalPad(winW), [winW]);
  const columns = useMemo(() => galleryColumns(winW), [winW]);
  const carouselH = useMemo(() => carouselHeight(winW), [winW]);
  const gutter = spacing.sm;
  const contentW = winW - pad * 2;
  const cellW = (contentW - gutter * (columns - 1)) / columns;

  const items = useMemo<GalleryItem[]>(() => {
    if (gallery.length > 0) return gallery;
    if (heroFallback?.length) {
      return heroFallback.map((s) => ({ src: s.image, caption: s.title }));
    }
    return [];
  }, [gallery, heroFallback]);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        wrap: { paddingTop: spacing.lg },
        headRow: {
          flexDirection: 'row',
          alignItems: 'flex-start',
          gap: spacing.md,
          paddingHorizontal: pad,
        },
        accentBar: { width: 4, height: 40, borderRadius: 2, backgroundColor: colors.gold, marginTop: 4 },
        headText: { flex: 1 },
        sectionTitle: {
          color: colors.cream,
          fontSize: winW >= 600 ? 24 : 22,
          fontWeight: '800',
          letterSpacing: -0.4,
        },
        sectionSub: {
          color: colors.textMuted,
          fontSize: winW >= 600 ? 15 : 14,
          lineHeight: winW >= 600 ? 22 : 20,
          marginTop: 6,
        },
        slideOuter: { width: winW, alignItems: 'center', paddingTop: spacing.md },
        slideCard: {
          width: contentW,
          height: carouselH,
          borderRadius: radius.xl,
          overflow: 'hidden',
          borderWidth: 1,
          borderColor: colors.border,
          backgroundColor: colors.bgCard,
          ...Platform.select({
            ios: {
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 10 },
              shadowOpacity: 0.2,
              shadowRadius: 14,
            },
            android: { elevation: 8 },
          }),
        },
        featuredGrid: {
          paddingHorizontal: pad,
          paddingTop: spacing.md,
        },
        featuredRow: {
          flexDirection: 'row',
          marginBottom: gutter,
        },
        featuredCell: {
          flex: 1,
          height: (contentW - gutter) / 2,
        },
        featuredCellRight: {
          marginLeft: gutter,
        },
        featuredInner: {
          flex: 1,
          borderRadius: radius.lg,
          overflow: 'hidden',
          borderWidth: 1,
          borderColor: colors.border,
          backgroundColor: colors.bgCard,
        },
        slideImg: { ...StyleSheet.absoluteFillObject },
        slideGrad: { position: 'absolute', left: 0, right: 0, bottom: 0, height: Math.min(130, Math.round(carouselH * 0.42)) },
        slideCaption: {
          position: 'absolute',
          left: spacing.md,
          right: spacing.md,
          bottom: spacing.md,
        },
        capTitle: {
          color: colors.cream,
          fontSize: winW >= 600 ? 18 : 17,
          fontWeight: '800',
          textShadowColor: 'rgba(0,0,0,0.4)',
          textShadowOffset: { width: 0, height: 1 },
          textShadowRadius: 6,
        },
        tapHint: {
          alignSelf: 'center',
          marginTop: spacing.sm,
          fontSize: 11,
          fontWeight: '700',
          letterSpacing: 1.2,
          color: colors.textMuted,
          textTransform: 'uppercase',
        },
        dots: {
          flexDirection: 'row',
          justifyContent: 'center',
          flexWrap: 'wrap',
          gap: 6,
          marginTop: spacing.md,
          marginBottom: spacing.lg,
          paddingHorizontal: pad,
        },
        dot: { height: 6, borderRadius: 3, backgroundColor: colors.gold },
        gridHeadRow: {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingHorizontal: pad,
          marginBottom: spacing.sm,
        },
        gridLabel: { color: colors.cream, fontSize: 17, fontWeight: '800', letterSpacing: -0.2 },
        gridHint: { color: colors.goldMuted, fontSize: 12, fontWeight: '600' },
        grid: {
          paddingHorizontal: pad,
          paddingBottom: spacing.md,
        },
        gridRow: {
          flexDirection: 'row',
          marginBottom: gutter,
        },
        cell: {
          flex: 1,
          height: cellW,
          borderRadius: radius.lg,
          overflow: 'hidden',
          borderWidth: 1,
          borderColor: colors.border,
          backgroundColor: colors.surface,
        },
        cellRight: {
          marginLeft: gutter,
        },
        cellImg: { flex: 1 },
        modalRoot: { flex: 1, backgroundColor: colors.heroBg },
        modalBackdrop: { ...StyleSheet.absoluteFillObject },
        modalBackdropGrad: { flex: 1 },
        modalVignette: { ...StyleSheet.absoluteFillObject },
        modalImgWrap: { flex: 1, justifyContent: 'center' },
        modalClose: {
          position: 'absolute',
          top: 12,
          right: pad,
          zIndex: 4,
        },
        closePill: {
          flexDirection: 'row',
          alignItems: 'center',
          gap: 8,
          paddingVertical: 10,
          paddingHorizontal: 18,
          borderRadius: 999,
          borderWidth: 1,
          borderColor: colors.gold + '66',
          backgroundColor: colors.overlay,
        },
        closePillTxt: { color: colors.cream, fontSize: 15, fontWeight: '800', letterSpacing: 0.3 },
        modalImg: { flex: 1 },
      }),
    [colors, winW, pad, contentW, carouselH, cellW, gutter]
  );

  if (items.length === 0) return null;

  return (
    <Animated.View entering={FadeInDown.delay(60).springify().damping(17)} style={styles.wrap}>
      <View style={styles.headRow}>
        <View style={styles.accentBar} />
        <View style={styles.headText}>
          <Text style={styles.sectionTitle}>The hotel</Text>
          <Text style={styles.sectionSub}>Spaces and moments from the property—tap any photo to view full screen.</Text>
        </View>
      </View>

      <View style={styles.featuredGrid}>
        {[0, 2].map((rowStart) => {
          const rowItems = items.slice(rowStart, rowStart + 2);
          if (rowItems.length === 0) return null;
          return (
            <View key={`hotel-featured-row-${rowStart}`} style={styles.featuredRow}>
              {rowItems.map((item, j) => {
                const i = rowStart + j;
                return (
                  <View
                    key={`hotel-featured-${i}-${item.src}`}
                    style={[styles.featuredCell, j === 1 && styles.featuredCellRight]}
                  >
                    <Animated.View
                      entering={ZoomIn.delay(i * 60).springify().damping(16)}
                      style={styles.featuredInner}
                    >
                      <Pressable
                        style={StyleSheet.absoluteFill}
                        onPress={() => setLightboxUri(mediaUrl(item.src))}
                      >
                        <Image
                          source={{ uri: mediaUrl(item.src) }}
                          style={styles.slideImg}
                          contentFit="cover"
                        />
                        <LinearGradient colors={['transparent', colors.overlay]} style={styles.slideGrad} />
                        {item.caption ? (
                          <View style={styles.slideCaption}>
                            <Text style={styles.capTitle} numberOfLines={1}>
                              {item.caption}
                            </Text>
                          </View>
                        ) : null}
                      </Pressable>
                    </Animated.View>
                  </View>
                );
              })}
            </View>
          );
        })}
      </View>

      <Text style={styles.tapHint}>Tap to expand</Text>
      <View style={{ height: spacing.sm }} />

      <View style={styles.gridHeadRow}>
        <Text style={styles.gridLabel}>Gallery</Text>
        <Text style={styles.gridHint}>{items.length} photos</Text>
      </View>
      <View style={styles.grid}>
        {Array.from({ length: Math.ceil(items.length / 2) }).map((_, rowIdx) => {
          const rowStart = rowIdx * 2;
          const rowItems = items.slice(rowStart, rowStart + 2);
          return (
            <View key={`g-row-${rowIdx}`} style={styles.gridRow}>
              {rowItems.map((item, j) => {
                const i = rowStart + j;
                return (
                  <Animated.View
                    key={`g-${i}-${item.src}`}
                    entering={ZoomIn.delay(Math.min(i, 8) * 40).springify().damping(16)}
                    style={[styles.cell, j === 1 && styles.cellRight]}
                  >
                    <Pressable style={StyleSheet.absoluteFill} onPress={() => setLightboxUri(mediaUrl(item.src))}>
                      <Image source={{ uri: mediaUrl(item.src) }} style={styles.cellImg} contentFit="cover" />
                    </Pressable>
                  </Animated.View>
                );
              })}
              {rowItems.length === 1 ? <View style={[styles.cell, styles.cellRight, { opacity: 0 }]} /> : null}
            </View>
          );
        })}
      </View>

      <Modal visible={!!lightboxUri} transparent animationType="none" onRequestClose={() => setLightboxUri(null)}>
        {lightboxUri ? (
          <View style={styles.modalRoot}>
            <Pressable style={styles.modalBackdrop} onPress={() => setLightboxUri(null)}>
              <Animated.View entering={FadeIn.duration(220)} style={StyleSheet.absoluteFill}>
                <LinearGradient
                  colors={['rgba(0,0,0,0.88)', 'rgba(12,8,4,0.96)', '#000']}
                  style={styles.modalBackdropGrad}
                />
              </Animated.View>
            </Pressable>
            <LinearGradient
              pointerEvents="none"
              colors={['rgba(0,0,0,0.5)', 'transparent', 'transparent', 'rgba(0,0,0,0.65)']}
              locations={[0, 0.2, 0.75, 1]}
              style={styles.modalVignette}
            />
            <Animated.View entering={ZoomIn.springify().damping(16)} style={styles.modalImgWrap}>
              <Image pointerEvents="none" source={{ uri: lightboxUri }} style={styles.modalImg} contentFit="contain" />
            </Animated.View>
            <SafeAreaView edges={['top']} style={styles.modalClose} pointerEvents="box-none">
              <Pressable
                onPress={() => setLightboxUri(null)}
                style={({ pressed }) => [styles.closePill, pressed && { opacity: 0.9 }]}
              >
                <Ionicons name="close-circle" size={22} color={colors.gold} />
                <Text style={styles.closePillTxt}>Close</Text>
              </Pressable>
            </SafeAreaView>
          </View>
        ) : null}
      </Modal>
    </Animated.View>
  );
}
