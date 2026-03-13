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
        primary: [
          '#6750A4', '#EADDFF', '#21005D', '#D0BCFF',
          '#4F378B', '#E8DEF8', '#7D5260',
        ],
        secondary: [
          '#625B71', '#E8DEF8', '#1D192B', '#CCC2DC',
        ],
        tertiary: [
          '#7D5260', '#FFD8E4', '#31111D', '#EFB8C8',
        ],
        error: [
          '#B3261E', '#F9DEDC', '#601410', '#F2B8B5',
        ],
        surface: [
          '#FFFBFE', '#1C1B1F', '#E6E1E5', '#49454F',
          '#313033', '#E7E0EC', '#CAC4D0',
        ],
        outline: [
          '#79747E', '#938F99',
        ],
        neutral: [
          '#FFFBFE', '#1C1B1F', '#E6E1E5', '#C4C7C5',
          '#E7E0EC', '#49454F', '#CAC4D0',
        ],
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
