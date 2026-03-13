import { DesignGuidelines } from '../types';

export const materialDesign3: DesignGuidelines = {
  id: 'material-design-3',
  name: 'Material Design 3',
  version: '1.0.0',
  description: 'Google Material Design 3 (Material You) guidelines',
  rules: {
    spacing: {
      baseUnit: 4,
      allowedValues: [0, 4, 8, 12, 16, 20, 24, 28, 32, 36, 40, 48, 56, 64, 72, 80, 96],
      tolerance: 1,
    },
    typography: {
      fontFamilies: ['Roboto', 'Roboto Flex', 'Google Sans', 'Inter', 'SF Pro'],
      scales: {
        displayLarge: { size: 57, lineHeight: 64, weight: 400 },
        displayMedium: { size: 45, lineHeight: 52, weight: 400 },
        displaySmall: { size: 36, lineHeight: 44, weight: 400 },
        headlineLarge: { size: 32, lineHeight: 40, weight: 400 },
        headlineMedium: { size: 28, lineHeight: 36, weight: 400 },
        headlineSmall: { size: 24, lineHeight: 32, weight: 400 },
        titleLarge: { size: 22, lineHeight: 28, weight: 400 },
        titleMedium: { size: 16, lineHeight: 24, weight: 500 },
        titleSmall: { size: 14, lineHeight: 20, weight: 500 },
        bodyLarge: { size: 16, lineHeight: 24, weight: 400 },
        bodyMedium: { size: 14, lineHeight: 20, weight: 400 },
        bodySmall: { size: 12, lineHeight: 16, weight: 400 },
        labelLarge: { size: 14, lineHeight: 20, weight: 500 },
        labelMedium: { size: 12, lineHeight: 16, weight: 500 },
        labelSmall: { size: 11, lineHeight: 16, weight: 500 },
      },
      sizeTolerance: 1,
    },
    colors: {
      palette: {
        primary: ['#6750A4', '#EADDFF', '#21005D', '#D0BCFF', '#4F378B', '#E8DEF8'],
        secondary: ['#625B71', '#E8DEF8', '#1D192B', '#CCC2DC'],
        tertiary: ['#7D5260', '#FFD8E4', '#31111D', '#EFB8C8'],
        error: ['#B3261E', '#F9DEDC', '#601410', '#F2B8B5'],
        surface: ['#FFFBFE', '#1C1B1F', '#E6E1E5', '#49454F', '#313033'],
        outline: ['#79747E', '#938F99'],
      },
      allowOpacity: true,
      colorTolerance: 10,
    },
    cornerRadius: {
      allowedValues: [0, 4, 8, 12, 16, 20, 24, 28, 9999],
      tolerance: 1,
    },
    touchTargets: {
      minimum: 48,
    },
  },
};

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
        systemGray: ['#8E8E93', '#636366', '#48484A', '#3A3A3C', '#2C2C2E', '#1C1C1E'],
        background: ['#FFFFFF', '#000000', '#F2F2F7', '#1C1C1E'],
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

export const presetGuidelines: DesignGuidelines[] = [materialDesign3, appleHIG];
