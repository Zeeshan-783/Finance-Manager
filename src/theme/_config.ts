import type { ThemeConfiguration } from '@/theme/types/config';

import { DarkTheme, DefaultTheme } from '@react-navigation/native';

export const enum Variant {
  DARK = 'dark',
}

const colorsLight = {
  gray100: '#DFDFDF',
  gray200: '#A1A1A1',
  gray400: '#4D4D4D',
  gray50: '#EFEFEF',
  gray800: '#303030',
  modalBackground: 'rgba(0, 0, 0, 0.5)', // Semi-transparent Black for Modals
  modalBackgroundLight: 'rgba(0, 0, 0, 0.2)',
  primaryBackground: '#F3F4F6', //softGrey
  background: '#1C4D7B',
  text: 'rgba(0, 0, 0, 0.87)',
  primary: '#F3F4F6',
  seconday: '#1E293B',
  secondaryText: '#1C4D7B',
  error: '#B00020',
  success: '#4CAF50',
  warning: '#FF9800',
  placholder: 'rgba(59, 20, 231, 0.44)',
  selectedPlaceholder: 'rgba(206, 21, 21, 0.5)'


} as const;

const colorsDark = {
  gray100: '#000000',
  gray200: '#BABABA',
  gray400: '#969696',
  gray50: '#EFEFEF',
  gray800: '#E0E0E0',
  modalBackground: 'rgba(0, 0, 0, 0.5)', // Semi-transparent Black for Modals
  modalBackgroundLight: 'rgba(0, 0, 0, 0.2)',
  primaryBackground: '#888888',
  background: '#1C4D7B',
  text: 'rgba(0, 0, 0, 0.87)',
  primary: '#3333333',
  seconday: '#1E293B',
  secondaryText: '#1C4D7B',
  error: '#B00020',
  success: '#4CAF50',
  warning: '#FF9800',
  placholder: 'rgba(28, 77, 123, 0.91)',
  selectedPlaceholder: 'rgba(206, 21, 21, 0.33)'

} as const;

const sizes = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 16, 20, 24, 28, 32, 40, 80] as const;

export const config = {
  backgrounds: colorsLight,
  borders: {
    colors: colorsLight,
    radius: [1, 2, 3, 4, 5, 6, 8, 10, 12, 14, 16],
    widths: [1, 2],
  },
  colors: colorsLight,
  fonts: {
    colors: colorsLight,
    sizes,
  },
  gutters: sizes,
  navigationColors: {
    ...DefaultTheme.colors,
    background: colorsLight.gray50,
    card: colorsLight.gray50,
  },
  variants: {
    dark: {
      backgrounds: colorsDark,
      borders: {
        colors: colorsDark,
      },
      colors: colorsDark,
      fonts: {
        colors: colorsDark,
      },
      navigationColors: {
        ...DarkTheme.colors,
        background: colorsDark.primaryBackground,
        card: colorsDark.primaryBackground,
      },
    },
  },
} as const satisfies ThemeConfiguration;
