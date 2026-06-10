export const colors = {
  // ICQ signature green
  icqGreen: '#5CB832',
  icqGreenLight: '#7DD94A',
  icqGreenDark: '#3E8A22',
  icqGreenGlow: 'rgba(92, 184, 50, 0.3)',
  icqGreenSubtle: 'rgba(92, 184, 50, 0.1)',

  // Status indicators
  statusOnline: '#5CB832',
  statusAway: '#FFB800',
  statusOccupied: '#E63946',
  statusDnd: '#8B1A1A',
  statusOffline: '#555B63',
  statusInvisible: '#A0A8B0',

  // ICQ brand yellow (daisy center)
  icqYellow: '#FFD700',
  icqOrange: '#FF6B35',

  // Dark theme
  bgPrimary: '#0D1117',
  bgSecondary: '#161B22',
  bgCard: '#1C2128',
  bgCardActive: '#252C36',
  bgInput: '#0D1117',

  // Text
  textPrimary: '#E6EDF3',
  textSecondary: '#8B949E',
  textMuted: '#484F58',
  textInverse: '#0D1117',
  textGreen: '#5CB832',

  // Message bubbles
  bubbleOut: '#1A3A0D',
  bubbleOutBorder: '#2A5A18',
  bubbleIn: '#1C2128',
  bubbleInBorder: '#30363D',
  bubbleOutText: '#D8F0C0',
  bubbleInText: '#E6EDF3',

  // Borders
  border: '#30363D',
  borderLight: '#21262D',
  borderGreen: 'rgba(92, 184, 50, 0.4)',

  // Header gradient stops
  headerTop: '#0A1A04',
  headerBottom: '#0D1117',

  // Misc
  separator: '#21262D',
  overlay: 'rgba(0,0,0,0.6)',
  white: '#FFFFFF',
  transparent: 'transparent',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const radius = {
  sm: 6,
  md: 10,
  lg: 16,
  xl: 20,
  full: 999,
};

export const fontSizes = {
  xs: 11,
  sm: 13,
  md: 15,
  lg: 17,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const fontWeights = {
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
  heavy: '800' as const,
};
