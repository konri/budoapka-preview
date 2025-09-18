const colors = {
  pylon: '#F04D29',
  main: '#EB590D',
  cobalt: '#0E316F',
  royal: '#2166DE',
  teal: '#00C8D8',
  green: '#00C982',
  orange: '#F58502',
  magenta: '#CD14AB',
  yellow: '#FFBE0D',
  ink: '#262626',
  granite: '#666666',
  gunmetal: '#999999',
  steel: '#D8D8D8',
  ice: '#F5F5F5',
  white: '#FFFFFF',
  mutedBlue: '#EEF4FF',
  mutedYellow: '#FFFAE6',
  mutedRed: '#FFEBE6',
  mutedGreen: '#E3FCEF',
  regentGrey: '#8193B2',
  black: '#000',
  gray: '#999',
  lightGray: '#f2f2f2',
}
export const themeColors = {
  calendarPicker: {
    todayColor: colors.cobalt,
    dayColor: colors.ink,
    rangeColor: colors.main,
    disabled: colors.ice,
    headerBackground: colors.white,
    calendarBackground: colors.white,
    arrowColor: colors.white,
    monthTextColor: colors.white,
    textSectionTitleColor: colors.black,
    textDisabledColor: colors.gunmetal,
    container: { backgroundColor: colors.main },
    textActive: colors.white,
    textInactive: colors.gunmetal,
    textToday: colors.cobalt,
    textMain: colors.ink,
    cancel: colors.gray,
    main: colors.royal,
  },
}

const WIDTH = 50
const HEIGHT = 50

export const startingDay = {
  width: '100%',
  height: HEIGHT,
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: 0,
  borderTopLeftRadius: 50,
  borderBottomLeftRadius: 50,
  backgroundColor: themeColors.calendarPicker.rangeColor,
}

export const endingDay = {
  width: '100%',
  height: HEIGHT,
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: 0,
  borderTopRightRadius: 50,
  borderBottomRightRadius: 50,
  backgroundColor: themeColors.calendarPicker.rangeColor,
}

export const bulletDay = {
  backgroundColor: themeColors.calendarPicker.rangeColor,
  borderRadius: 50,
  width: WIDTH,
  height: HEIGHT,
  alignItems: 'center',
  justifyContent: 'center',
}

export const emptyDay = {
  width: WIDTH,
  height: HEIGHT,
  alignItems: 'center',
  justifyContent: 'center',
}

export const customFillar = {
  backgroundColor: themeColors.calendarPicker.rangeColor,
  borderRadius: 0,
  width: '101%',
  height: HEIGHT,
  alignItems: 'center',
  justifyContent: 'center',
}

export const customDisabledFillar = {
  backgroundColor: themeColors.calendarPicker.disabled,
  borderRadius: 0,
  width: '101%',
  height: HEIGHT,
  alignItems: 'center',
  justifyContent: 'center',
}

export const theme = {
  'stylesheet.calendar.main': {
    container: {
      backgroundColor: themeColors.calendarPicker.container.backgroundColor,
    },
  },
  'stylesheet.calendar.header': {
    week: {
      marginTop: 7,
      paddingTop: 14,
      flexDirection: 'row',
      justifyContent: 'space-around',
      backgroundColor: themeColors.calendarPicker.headerBackground,
    },
  },
  textDisabledColor: themeColors.calendarPicker.textDisabledColor,
  calendarBackground: themeColors.calendarPicker.calendarBackground,
  textSectionTitleColor: themeColors.calendarPicker.textSectionTitleColor,
  arrowColor: themeColors.calendarPicker.textSectionTitleColor,
  // header element - name of the week
  textDayHeaderFontFamily: 'Avenir Next',
  textDayHeaderFontWeight: '700',
  textDayHeaderFontSize: 14,
  //Header elememnt month name
  textMonthFontFamily: 'Avenir Next',
  textMonthFontWeight: '700',
  textMonthFontSize: 18,
  monthTextColor: themeColors.calendarPicker.monthTextColor,
}
