import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import AnimatedRe, { FadeInDown } from 'react-native-reanimated';

import { HOTEL_STOCK_IMAGES } from '../constants/hotelStockImages';
import { radius, spacing, useTheme } from '../theme';

const CARD_W = 224;
const CARD_H = 320;
const CARD_MX = 16;
const ITEM_STRIDE = CARD_W + CARD_MX * 2;

/** Rooms, garden, pool, lobby — marquee strip (English only). */
const MARQUEE_CARDS = [
  { title: 'Deluxe room', image: HOTEL_STOCK_IMAGES.roomWarm },
  { title: 'Garden & lawn', image: HOTEL_STOCK_IMAGES.gardenResort },
  { title: 'Swimming pool', image: HOTEL_STOCK_IMAGES.poolResort },
  { title: 'Grand lobby', image: HOTEL_STOCK_IMAGES.lobby },
  { title: 'Balcony view', image: HOTEL_STOCK_IMAGES.roomBalcony },
  { title: 'Restaurant & bar', image: HOTEL_STOCK_IMAGES.restaurant },
] as const;

export function HomeMarqueeSection() {
  const { colors } = useTheme();
  const translateX = useRef(new Animated.Value(0)).current;
  const loopRef = useRef<Animated.CompositeAnimation | null>(null);

  const segmentWidth = ITEM_STRIDE * MARQUEE_CARDS.length;
  const duration = MARQUEE_CARDS.length * 2500;

  const startLoop = useCallback(() => {
    loopRef.current?.stop();
    translateX.setValue(0);
    loopRef.current = Animated.loop(
      Animated.sequence([
        Animated.timing(translateX, {
          toValue: -segmentWidth,
          duration,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
        Animated.timing(translateX, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),
      ])
    );
    loopRef.current.start();
  }, [duration, segmentWidth, translateX]);

  useEffect(() => {
    startLoop();
    return () => loopRef.current?.stop();
  }, [startLoop]);

  const pause = () => {
    loopRef.current?.stop();
    translateX.stopAnimation();
  };

  const resume = () => {
    translateX.setValue(0);
    startLoop();
  };

  const styles = useMemo(
    () =>
      StyleSheet.create({
        section: {
          backgroundColor: colors.bg,
          paddingTop: spacing.xl,
          paddingBottom: spacing.lg,
        },
        head: { paddingHorizontal: spacing.md, marginBottom: spacing.md },
        kicker: {
          color: colors.gold,
          fontSize: 11,
          fontWeight: '800',
          letterSpacing: 2.4,
          marginBottom: spacing.sm,
        },
        title: { color: colors.cream, fontSize: 22, fontWeight: '800', letterSpacing: -0.4 },
        sub: { color: colors.textMuted, fontSize: 14, marginTop: 6, lineHeight: 20 },
        trackOuter: {
          position: 'relative',
          overflow: 'hidden',
          height: CARD_H + 8,
        },
        edgeLeft: {
          position: 'absolute',
          left: 0,
          top: 0,
          bottom: 0,
          width: 56,
          zIndex: 6,
        },
        edgeRight: {
          position: 'absolute',
          right: 0,
          top: 0,
          bottom: 0,
          width: 72,
          zIndex: 6,
        },
        row: { flexDirection: 'row', alignItems: 'center' },
        cardWrap: {
          width: CARD_W,
          height: CARD_H,
          marginHorizontal: CARD_MX,
          borderRadius: radius.lg,
          overflow: 'hidden',
          borderWidth: 1,
          borderColor: colors.border,
          backgroundColor: colors.bgCard,
        },
        cardImg: { ...StyleSheet.absoluteFillObject },
        cardGrad: {
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: '55%',
        },
        cardTitle: {
          position: 'absolute',
          left: spacing.sm,
          right: spacing.sm,
          bottom: spacing.md,
          color: colors.cream,
          fontSize: 16,
          fontWeight: '700',
          textAlign: 'center',
          lineHeight: 22,
          textShadowColor: 'rgba(0,0,0,0.55)',
          textShadowOffset: { width: 0, height: 1 },
          textShadowRadius: 8,
        },
        hint: {
          textAlign: 'center',
          marginTop: spacing.md,
          paddingHorizontal: spacing.lg,
          color: colors.textMuted,
          fontSize: 12,
          fontWeight: '600',
        },
      }),
    [colors]
  );

  const duplicated = [...MARQUEE_CARDS, ...MARQUEE_CARDS];

  return (
    <AnimatedRe.View entering={FadeInDown.delay(40).springify().damping(16)} style={styles.section}>
      <View style={styles.head}>
        <Text style={styles.kicker}>IN MOTION</Text>
        <Text style={styles.title}>Rooms · garden · pool</Text>
        <Text style={styles.sub}>Touch and hold the strip to pause the scroll.</Text>
      </View>

      <View style={styles.trackOuter}>
        <LinearGradient
          colors={[colors.bg, `${colors.bg}00`]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={styles.edgeLeft}
          pointerEvents="none"
        />
        <LinearGradient
          colors={[`${colors.bg}00`, colors.bg]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={styles.edgeRight}
          pointerEvents="none"
        />

        <Animated.View
          style={[styles.row, { transform: [{ translateX }] }]}
          onTouchStart={pause}
          onTouchEnd={resume}
          onTouchCancel={resume}
        >
          {duplicated.map((card, index) => (
            <View key={`${card.title}-${index}`} style={styles.cardWrap} pointerEvents="none">
              <Image source={{ uri: card.image }} style={styles.cardImg} contentFit="cover" />
              <LinearGradient
                pointerEvents="none"
                colors={['transparent', 'rgba(0,0,0,0.55)']}
                style={styles.cardGrad}
              />
              <Text style={styles.cardTitle} numberOfLines={3} pointerEvents="none">
                {card.title}
              </Text>
            </View>
          ))}
        </Animated.View>
      </View>

      <Text style={styles.hint}>Release to resume the loop.</Text>
    </AnimatedRe.View>
  );
}
