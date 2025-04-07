import type { ImageStyle, TextStyle, ViewStyle } from 'react-native';
import type { ComponentTheme } from '@/theme/types/theme';
import { WP } from '@/utils';

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
interface AllStyle
  extends Record<string, AllStyle | ImageStyle | TextStyle | ViewStyle> { }

export default ({ backgrounds, fonts, layout, gutters, borders, colors }: ComponentTheme) => {
  return {
    main: {
      ...layout.flex_1,
      ...backgrounds.primary,

    },
    header: {
      ...gutters.padding_2,
      ...layout.fullWidth,
      ...gutters.paddingRight_6
    },
    rowContainer: {
      ...layout.row,
      ...layout.justifyBetween,
      ...layout.itemsCenter,
    },
    centreContainer: {
      ...layout.row,
      ...layout.justifyAround,
      ...layout.itemsCenter,
    },
    centre: {
      ...layout.itemsCenter,
      ...layout.justifyCenter,
    },
    messageContainer: {
      ...layout.itemSelfCentre,
      ...gutters.padding_3,
      ...borders.rounded_3,
      ...borders.primary,
      ...borders.w_1,
      ...gutters.margin_3,
      boxShadow: '0px 0px 5px 0px rgba(28, 77, 122, 0.75)',
      elevation: 5,
      width: WP(92),
      backgroundColor: colors.primaryBackground,

    },
    pagerViewButton: {
      backgroundColor: colors.primary,
      width: WP(100),
      boxShadow: '2px 2px 5px 2px rgba(28, 77, 122, 0.75)',

    },
    pageButton: {
      ...gutters.marginHorizontal_1,
      ...gutters.padding_3,
      width: WP(50),
      backgroundColor: colors.primary,
    },
    modalBackground: {
      ...layout.flex_1,
      backgroundColor: colors.modalBackgroundLight,
    },
    modalContainer: {
      ...gutters.padding_2,
      ...borders.rounded_2,
      ...borders.background,
      backgroundColor: colors.primaryBackground,
      width: WP(94),
      elevation: 4
    },
    topView: {
      ...gutters.padding_2,
      ...layout.itemSelfCentre,
      width: WP(95),
    },
    input: {
      ...layout.itemSelfCentre,
      ...backgrounds.primary,
      width: WP(88)
    },
    button: {
      ...borders.rounded_1,
      ...gutters.margin_4,
      ...gutters.padding_2,
      ...layout.itemSelfCentre,
      width: WP(88)

    },
    label: {
      ...fonts.size_5,
      ...fonts.primary
    },
    accountContainer: {
      ...gutters.margin_2,
      ...borders.rounded_2,
      ...borders.background,
      ...layout.itemSelfCentre,
      // borderWidth: WP(0.2),
      width: WP(92),
      boxShadow: '0px 0px 5px 0px rgba(28, 77, 122, 0.75)',
    },
    typeButton: {
      ...gutters.padding_2,
      ...gutters.margin_2,
      ...borders.rounded_2,
    },
    typeText: {
      ...fonts.primary,
      ...fonts.size_5,
      ...fonts.bold,
    },


  } as const satisfies AllStyle;
};
