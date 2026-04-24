import React, { useMemo } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

type Props = {
  /** Background of the section above the wave. */
  colorTop: string;
  /** Background of the section below the wave (wave fill). */
  colorBottom: string;
  /** Wave height in px */
  height?: number;
};

/**
 * Smooth horizontal wave between two colored sections.
 */
export function WaveSeparator({ colorTop, colorBottom, height = 22 }: Props) {
  const { width: winW } = useWindowDimensions();
  const w = Math.ceil(Math.max(winW || 360, 1));

  const d = useMemo(() => {
    const h = height;
    return `M0,${h * 0.55} Q${w * 0.25},0 ${w * 0.5},${h * 0.55} T${w},${h * 0.55} L${w},${h + 8} L0,${h + 8} Z`;
  }, [w, height]);

  const hTotal = height + 8;

  return (
    <View style={[styles.wrap, { height: hTotal, backgroundColor: colorTop }]}>
      <Svg
        width={w}
        height={hTotal}
        viewBox={`0 0 ${w} ${hTotal}`}
        preserveAspectRatio="none"
        style={StyleSheet.absoluteFill}
      >
        <Path d={d} fill={colorBottom} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: '100%', overflow: 'hidden' },
});
