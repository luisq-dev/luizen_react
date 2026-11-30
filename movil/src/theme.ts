export const colors = {
  bg: '#05070D',
  bgSoft: '#080C15',
  surface: '#0C121D',
  surfaceAlt: '#111A28',
  surfaceHigh: '#162032',
  border: 'rgba(255,255,255,0.08)',
  borderStrong: 'rgba(255,255,255,0.16)',
  text: '#F5F8FC',
  muted: '#97A3B8',
  faint: '#5D6A7E',
  primary: '#3EE8F2',
  primaryDeep: '#0EA5B7',
  primarySoft: 'rgba(62,232,242,0.12)',
  accent: '#8B5CF6',
  pink: '#FF4D8D',
  gold: '#FFC857',
  green: '#34D399',
  danger: '#FF6B6B',
  overlay: 'rgba(5,7,13,0.82)',
};

export const gradients = {
  hero: ['rgba(5,7,13,0)', 'rgba(5,7,13,0.55)', '#05070D'] as const,
  fadeTop: ['rgba(5,7,13,0.9)', 'rgba(5,7,13,0)'] as const,
  primaryButton: ['#3EE8F2', '#22C3D6'] as const,
  poster: ['rgba(5,7,13,0)', 'rgba(5,7,13,0.15)', 'rgba(5,7,13,0.94)'] as const,
  brand: ['#3EE8F2', '#8B5CF6'] as const,
};

export const fonts = {
  regular: 'SpaceGrotesk_400Regular',
  medium: 'SpaceGrotesk_500Medium',
  semibold: 'SpaceGrotesk_600SemiBold',
  bold: 'SpaceGrotesk_700Bold',
};

export const radius = {
  sm: 10,
  md: 14,
  lg: 20,
  xl: 26,
  xxl: 34,
  full: 999,
};

export const spacing = (value: number) => value;

export const shadow = {
  card: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.35,
    shadowRadius: 24,
    elevation: 10,
  },
  glow: {
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 18,
    elevation: 8,
  },
};
