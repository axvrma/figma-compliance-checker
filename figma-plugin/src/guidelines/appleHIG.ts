import { DesignGuidelines } from '../types';

export const appleHIG: DesignGuidelines = {
  id: 'apple-hig',
  name: 'Apple Human Interface Guidelines',
  version: '1.0.0',
  description: 'Apple Human Interface Guidelines for iOS/macOS',
  rules: {
    spacing: {
      baseUnit: 8,
      allowedValues: [0, 4, 8, 12, 16, 20, 24, 32, 40, 48, 56, 64],
      tolerance: 1,
    },
    typography: {
      fontFamilies: ['SF Pro', 'SF Pro Display', 'SF Pro Text', 'SF Pro Rounded', 'New York', 'Inter'],
      scales: {
        largeTitle: { size: 34, lineHeight: 41, weight: 400 },
        title1: { size: 28, lineHeight: 34, weight: 400 },
        title2: { size: 22, lineHeight: 28, weight: 400 },
        title3: { size: 20, lineHeight: 25, weight: 400 },
        headline: { size: 17, lineHeight: 22, weight: 600 },
        body: { size: 17, lineHeight: 22, weight: 400 },
        callout: { size: 16, lineHeight: 21, weight: 400 },
        subheadline: { size: 15, lineHeight: 20, weight: 400 },
        footnote: { size: 13, lineHeight: 18, weight: 400 },
        caption1: { size: 12, lineHeight: 16, weight: 400 },
        caption2: { size: 11, lineHeight: 13, weight: 400 },
      },
      sizeTolerance: 1,
    },
    colors: {
      palette: {
        systemBlue: ['#007AFF', '#0A84FF'],
        systemGreen: ['#34C759', '#30D158'],
        systemIndigo: ['#5856D6', '#5E5CE6'],
        systemOrange: ['#FF9500', '#FF9F0A'],
        systemPink: ['#FF2D55', '#FF375F'],
        systemPurple: ['#AF52DE', '#BF5AF2'],
        systemRed: ['#FF3B30', '#FF453A'],
        systemTeal: ['#5AC8FA', '#64D2FF'],
        systemYellow: ['#FFCC00', '#FFD60A'],
        systemGray: [
          '#8E8E93', '#636366', '#48484A', '#3A3A3C',
          '#2C2C2E', '#1C1C1E', '#AEAEB2', '#C7C7CC',
          '#D1D1D6', '#E5E5EA', '#F2F2F7',
        ],
        label: ['#000000', '#FFFFFF'],
        background: ['#FFFFFF', '#000000', '#F2F2F7', '#1C1C1E'],
        separator: ['#C6C6C8', '#38383A'],
      },
      allowOpacity: true,
      colorTolerance: 10,
    },
    cornerRadius: {
      allowedValues: [0, 4, 6, 8, 10, 12, 14, 16, 20, 22, 9999],
      tolerance: 1,
    },
    touchTargets: {
      minimum: 44,
    },
  },
};
