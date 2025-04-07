import type { UnionConfiguration } from '@/theme/types/config';
import type { Gutters } from '@/theme/types/gutters';
import { WP } from '@/utils';

import { type ViewStyle } from 'react-native';

export const generateGutters = (configuration: UnionConfiguration): Gutters => {
  return configuration.gutters.reduce((acc, curr) => {
    return Object.assign(acc, {
      [`gap_${curr}`]: {
        gap: WP(curr),
      },
      [`margin_${curr}`]: {
        margin: WP(curr),
      },
      [`marginBottom_${curr}`]: {
        marginBottom: WP(curr),
      },
      [`marginHorizontal_${curr}`]: {
        marginHorizontal: WP(curr),
      },
      [`marginLeft_${curr}`]: {
        marginLeft: WP(curr),
      },
      [`marginRight_${curr}`]: {
        marginRight: WP(curr),
      },
      [`marginTop_${curr}`]: {
        marginTop: WP(curr),
      },
      [`marginVertical_${curr}`]: {
        marginVertical: WP(curr),
      },
      [`padding_${curr}`]: {
        padding: WP(curr),
      },
      [`paddingBottom_${curr}`]: {
        paddingBottom: WP(curr),
      },
      [`paddingHorizontal_${curr}`]: {
        paddingHorizontal: WP(curr),
      },
      [`paddingLeft_${curr}`]: {
        paddingLeft: WP(curr),
      },
      [`paddingRight_${curr}`]: {
        paddingRight: curr,
      },
      [`paddingTop_${curr}`]: {
        paddingTop: curr,
      },
      [`paddingVertical_${curr}`]: {
        paddingVertical: WP(curr),
      },
    });
  }, {} as Gutters);
};

export const staticGutterStyles = {} as const satisfies Record<
  string,
  ViewStyle
>;
