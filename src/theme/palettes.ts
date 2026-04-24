export type ThemeColors = {
  bg: string;
  bgCard: string;
  /** Solid behind full-bleed hero / lightbox root (cinematic dark, same in both schemes). */
  heroBg: string;
  surface: string;
  gold: string;
  goldMuted: string;
  cream: string;
  textMuted: string;
  border: string;
  success: string;
  danger: string;
  overlay: string;
  /** Text on gold buttons (high contrast). */
  onGold: string;
  /** Bottom fade on hero / image overlays. */
  heroFade: string;
  /** Decorative gradient for empty hero strip. */
  heroAccent: string;
};

export const darkColors: ThemeColors = {
  bg: '#0c0b0a',
  bgCard: '#161412',
  heroBg: '#0c0b0a',
  surface: '#1e1c1a',
  gold: '#c9a962',
  goldMuted: '#8a7844',
  cream: '#f4efe6',
  textMuted: '#9a9188',
  border: '#2a2724',
  success: '#5c8f71',
  danger: '#c45c5c',
  overlay: 'rgba(12, 11, 10, 0.92)',
  onGold: '#0c0b0a',
  heroFade: 'rgba(12,11,10,0.88)',
  heroAccent: '#1a2e2c',
};

export const lightColors: ThemeColors = {
  bg: '#f4f1eb',
  bgCard: '#ffffff',
  heroBg: '#0c0b0a',
  surface: '#ebe6df',
  gold: '#9a7b2d',
  goldMuted: '#b59a52',
  cream: '#1c1a18',
  textMuted: '#5c5650',
  border: '#ddd8d0',
  success: '#3d6b4f',
  danger: '#a84848',
  overlay: 'rgba(28, 26, 24, 0.45)',
  onGold: '#0c0b0a',
  heroFade: 'rgba(244,241,235,0.92)',
  heroAccent: '#dfe8e6',
};
