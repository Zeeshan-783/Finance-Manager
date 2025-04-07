import type { ViewStyle } from 'react-native';
import type {
  BorderBottomRadius,
  BorderColors,
  BorderRadius,
  BorderTopRadius,
  BorderWidths,
} from '@/theme/types/borders';
import type { UnionConfiguration } from '@/theme/types/config';

import { config } from '@/theme/_config';
import { WP } from '@/utils';

/**
 * Generates border color styles from configuration
 * @param configuration
 */
export const generateBorderColors = (configuration: UnionConfiguration) => {
  return Object.entries(configuration.borders.colors ?? {}).reduce(
    (acc, [key, value]) => {
      return Object.assign(acc, {
        [`${key}`]: {
          borderColor: value,
        },
      });
    },
    {} as BorderColors,
  );
};

/**
 * Generates border radius styles from configuration
 */
export const generateBorderRadius = () => {
  return config.borders.radius.reduce(
    (acc, radius) => {
      return Object.assign(acc, {
        [`rounded_${radius}`]: {
          borderRadius: WP(radius),
        },
        [`roundedBottom_${radius}`]: {
          borderBottomLeftRadius: WP(radius),
          borderBottomRightRadius: WP(radius),
        },
        [`roundedBottomRight_${radius}`]: {
          borderBottomRightRadius: WP(radius),
        },
        [`roundedTop_${radius}`]: {
          borderTopLeftRadius: WP(radius),
          borderTopRightRadius: WP(radius),
        },
        [`roundedTopLeft_${radius}`]: {
          borderTopLeftRadius: WP(radius),
        },
      });
    },
    {} as BorderBottomRadius & BorderRadius & BorderTopRadius,
  );
};

/**
 * Generates border width styles from configuration
 */
export const generateBorderWidths = () => {
  return config.borders.widths.reduce((acc, width) => {
    return Object.assign(acc, {
      [`w_${width}`]: {
        borderWidth: WP(width),
      },
      [`wBottom_${width}`]: {
        borderBottomWidth: WP(width),
      },
      [`wLeft_${width}`]: {
        borderLeftWidth: WP(width),
      },
      [`wRight_${width}`]: {
        borderRightWidth: WP(width),
      },
      [`wTop_${width}`]: {
        borderTopWidth: WP(width),
      },
    });
  }, {} as BorderWidths);
};

/**
 * Static border styles
 * @desc These styles are not generated from configuration, you can add your own
 */
export const staticBorderStyles = {} as const satisfies Record<
  string,
  ViewStyle
>;
