import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  Easing,
} from 'react-native-reanimated';

import { radius, spacing, useTheme } from '../theme';

type Props = {
  images: string[];
  captions?: string[];
  title?: string;
  subtitle?: string;
};

const GAP = 8;

function clamp(v: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, v));
}

export function ExpandingGalleryStrip({
  images,
  captions,
  title = 'Inside our latest suites',
  subtitle = 'A visual walkthrough of the property — tap any photo to open it wide.',
}: Props) {
  const { colors } = useTheme();
  const { width: screenW, height: screenH } = useWindowDimensions();
  const [selected, setSelected] = useState(0);

  const count = images.length;

  // Responsive sizing — strip adapts to phones, foldables, and tablets.
  const isTablet = screenW >= 720;
  const isSmall = screenW < 360;
  const STRIP_HEIGHT = clamp(Math.round(screenH * (isTablet ? 0.46 : 0.44)), 260, 520);
  const COLLAPSED_W = isTablet ? 72 : isSmall ? 42 : 54;
  const expandedW = clamp(
    Math.round(screenW * (isTablet ? 0.56 : 0.72)),
    220,
    isTablet ? 560 : 440
  );
  const titleSize = isTablet ? 28 : isSmall ? 19 : 22;
  const subSize = isTablet ? 15 : isSmall ? 12 : 13;

  const styles = useMemo(
    () =>
      StyleSheet.create({
        wrap: { paddingTop: spacing.xl, paddingBottom: spacing.md },
        header: {
          paddingHorizontal: spacing.md,
          marginBottom: spacing.md,
        },
        title: {
          color: colors.cream,
          fontSize: titleSize,
          fontWeight: '800',
          letterSpacing: -0.4,
          textAlign: 'center',
        },
        subtitle: {
          color: colors.textMuted,
          fontSize: subSize,
          lineHeight: Math.round(subSize * 1.45),
          textAlign: 'center',
          marginTop: 6,
          maxWidth: isTablet ? 560 : 420,
          alignSelf: 'center',
        },
        stripScroll: {
          height: STRIP_HEIGHT,
        },
        stripContent: {
          flexDirection: 'row',
          paddingHorizontal: spacing.md,
          alignItems: 'center',
        },
        tile: {
          height: STRIP_HEIGHT,
          borderRadius: radius.lg,
          overflow: 'hidden',
          borderWidth: 1,
          borderColor: colors.border,
          backgroundColor: colors.bgCard,
        },
        img: { ...StyleSheet.absoluteFillObject },
        grad: {
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 140,
        },
        captionWrap: {
          position: 'absolute',
          left: spacing.md,
          right: spacing.md,
          bottom: spacing.md,
        },
        caption: {
          color: colors.cream,
          fontSize: 15,
          fontWeight: '700',
          textShadowColor: 'rgba(0,0,0,0.4)',
          textShadowOffset: { width: 0, height: 1 },
          textShadowRadius: 6,
        },
        indexPill: {
          position: 'absolute',
          top: spacing.sm,
          right: spacing.sm,
          paddingHorizontal: 10,
          paddingVertical: 4,
          borderRadius: 999,
          backgroundColor: 'rgba(0,0,0,0.55)',
          borderWidth: 1,
          borderColor: 'rgba(255,255,255,0.25)',
        },
        indexPillTxt: {
          color: colors.cream,
          fontSize: 11,
          fontWeight: '700',
          letterSpacing: 0.6,
        },
      }),
    [colors, STRIP_HEIGHT, titleSize, subSize, isTablet]
  );

  if (count === 0) return null;

  return (
    <Animated.View entering={FadeInDown.delay(80).duration(500)} style={styles.wrap}>
      <View style={styles.header}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.stripScroll}
        contentContainerStyle={styles.stripContent}
        decelerationRate="fast"
      >
        {images.map((uri, i) => (
          <GalleryTile
            key={`${uri}-${i}`}
            uri={uri}
            caption={captions?.[i]}
            index={i}
            total={count}
            selected={selected === i}
            expandedW={expandedW}
            collapsedW={COLLAPSED_W}
            gap={GAP}
            tileStyle={styles.tile}
            imgStyle={styles.img}
            gradStyle={styles.grad}
            gradColors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.7)']}
            captionWrap={styles.captionWrap}
            captionStyle={styles.caption}
            indexPill={styles.indexPill}
            indexPillTxt={styles.indexPillTxt}
            onPress={() => setSelected(i)}
          />
        ))}
      </ScrollView>
    </Animated.View>
  );
}

type TileProps = {
  uri: string;
  caption?: string;
  index: number;
  total: number;
  selected: boolean;
  expandedW: number;
  collapsedW: number;
  gap: number;
  tileStyle: any;
  imgStyle: any;
  gradStyle: any;
  gradColors: [string, string];
  captionWrap: any;
  captionStyle: any;
  indexPill: any;
  indexPillTxt: any;
  onPress: () => void;
};

function GalleryTile({
  uri,
  caption,
  index,
  total,
  selected,
  expandedW,
  collapsedW,
  gap,
  tileStyle,
  imgStyle,
  gradStyle,
  gradColors,
  captionWrap,
  captionStyle,
  indexPill,
  indexPillTxt,
  onPress,
}: TileProps) {
  const widthSV = useSharedValue(selected ? expandedW : collapsedW);
  const captionSV = useSharedValue(selected ? 1 : 0);

  useEffect(() => {
    widthSV.value = withTiming(selected ? expandedW : collapsedW, {
      duration: 420,
      easing: Easing.out(Easing.cubic),
    });
    captionSV.value = withTiming(selected ? 1 : 0, {
      duration: 260,
      easing: Easing.out(Easing.cubic),
    });
  }, [selected, expandedW, collapsedW, widthSV, captionSV]);

  const containerStyle = useAnimatedStyle(() => ({
    width: widthSV.value,
  }));

  const captionAnim = useAnimatedStyle(() => ({
    opacity: captionSV.value,
  }));

  return (
    <Animated.View style={[containerStyle, { marginRight: index === total - 1 ? 0 : gap }]}>
      <Pressable onPress={onPress} style={tileStyle}>
        <Image source={{ uri }} style={imgStyle} contentFit="cover" transition={300} />
        <LinearGradient colors={gradColors} style={gradStyle} />
        <View style={indexPill}>
          <Text style={indexPillTxt}>
            {String(index + 1).padStart(2, '0')}
          </Text>
        </View>
        <Animated.View style={[captionWrap, captionAnim]} pointerEvents="none">
          {caption ? <Text style={captionStyle}>{caption}</Text> : null}
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}
