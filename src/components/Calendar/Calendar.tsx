import React, { FC, useCallback, useEffect, useState } from 'react'
import { Modal, View, SafeAreaView, Pressable } from 'react-native'
import dayjs, { Dayjs } from 'dayjs'
import { Calendar, LocaleConfig, DateData } from 'react-native-calendars'
import { useTranslation } from 'react-i18next'
import i18n from 'i18next'
import ArrowLeftIcon from '@assets/icons/arrowLeft.svg'
import ArrowRightIcon from '@assets/icons/arrowRight.svg'
import { calendarLocaleEN, calendarLocalePL } from './locale'
import {
  bulletDay,
  customDisabledFillar,
  customFillar,
  emptyDay,
  endingDay,
  startingDay,
  theme,
  themeColors,
} from './styles'
import utc from 'dayjs/plugin/utc'
import timezone from 'dayjs/plugin/timezone'
import CloseIcon from '@assets/icons/closeIcon.svg'
import { TextVariantTypes } from '@/constants/textVariants'
import Text from '@components/shared/Text'
dayjs.extend(utc)
dayjs.extend(timezone)
dayjs.tz.setDefault('UTC')

interface CalendarProps {
  disabled?: boolean
  onApply?: (selectedDays: number[]) => void
  singleDaySelection?: boolean
  nonWorkingDays: number[]
  onCancel?: () => void
  onClear?: () => void
  selectedDates?: number[]
  visible: boolean
}

type DayObject = { [key: number]: { customStyles?: object } }

const CalendarPicker: FC<CalendarProps> = ({
  disabled,
  onApply,
  nonWorkingDays,
  singleDaySelection,
  onCancel,
  onClear,
  selectedDates,
  visible,
}) => {
  const { t } = useTranslation()

  const [selectedDays, setSelectedDays] = useState<DayObject>({})
  LocaleConfig.locales['en'] = calendarLocaleEN
  LocaleConfig.locales['pl'] = calendarLocalePL
  LocaleConfig.defaultLocale = i18n.language || 'en'

  const handleCancel = () => {
    if (onCancel) {
      onCancel()
    } else {
      setSelectedDays({})
      onClear?.()
    }
  }

  const shouldReverseDate = (startDate: Dayjs, endDate: Dayjs) =>
    startDate.isBefore(endDate)

  useEffect(() => {
    try {
      if (selectedDates && selectedDates.length > 1) {
        const startDate = dayjs(new Date(selectedDates[0]))
        const endDate = dayjs(new Date(selectedDates[1]))

        if (startDate.isSame(endDate, 'day')) {
          setSelectedDays({
            [new Date(selectedDates[0]).getTime()]: { customStyles: bulletDay },
          })
          return
        }
        const dayInBetween = endDate.diff(startDate, 'day')
        const fillerDate: DayObject = {}
        let dayToFill = startDate
        for (let index = 1; index < dayInBetween; index++) {
          //changed to 24 hours as summer/winter time would jump only 23 hours and would give bug during time skip from winter time to summer time
          dayToFill = dayToFill.add(24, 'hours')
          fillerDate[new Date(dayToFill as unknown as string).getTime()] = {
            customStyles: checkIfDayDisabled(dayToFill)
              ? customDisabledFillar
              : customFillar,
          }
        }
        setSelectedDays({
          [startDate.valueOf()]: {
            customStyles: startingDay,
          },
          [endDate.valueOf()]: {
            customStyles: endingDay,
          },
          ...fillerDate,
        })
      } else if (selectedDates?.length === 1) {
        const startDate = dayjs(new Date(selectedDates[0]))
        setSelectedDays({ [startDate.valueOf()]: { customStyles: bulletDay } })
      } else {
        setSelectedDays({})
      }
    } catch (error) {
      console.error(error)
    }
  }, [selectedDates, setSelectedDays])

  const isSameDay = (day: number, dateEntries: number) => day === dateEntries

  const checkIfDayDisabled = (dayToFill: Dayjs) => {
    return nonWorkingDays?.includes(dayjs.utc(dayToFill).day())
  }

  const handleDayPress = (day: DateData) => {
    const size = Object.keys(selectedDays).length
    if (singleDaySelection) {
      setSelectedDays({ [day.timestamp]: { customStyles: bulletDay } })
      return
    }
    if (size === 0) {
      setSelectedDays({ [day.timestamp]: { customStyles: bulletDay } })
    } else {
      if (
        isSameDay(day.timestamp, Number(Object.keys(selectedDays)[0])) ||
        isSameDay(day.timestamp, Number(Object.keys(selectedDays)[1]))
      ) {
        if (size === 1) {
          setSelectedDays({})
        } else {
          setSelectedDays({ [day.timestamp]: { customStyles: bulletDay } })
        }
      } else {
        const dateEntries = Object.entries(selectedDays)
        const start = dayjs(new Date(Number(dateEntries[0][0])))
        const end = dayjs(new Date(day.timestamp))
        const startDate = shouldReverseDate(start, end)
          ? dayjs(new Date(Number(dateEntries[0][0])))
          : dayjs(new Date(day.timestamp))
        const endDate = shouldReverseDate(start, end)
          ? dayjs(new Date(day.timestamp))
          : dayjs(new Date(Number(dateEntries[0][0])))
        const dayInBetween = endDate.diff(startDate, 'day')
        const fillerDate: DayObject = {}
        let dayToFill = startDate
        for (let index = 1; index < dayInBetween; index++) {
          //changed to 24 hours as summer/winter time would jump only 23 hours and would give bug during time skip from winter time to summer time
          dayToFill = dayToFill.add(24, 'hours')
          fillerDate[new Date(dayToFill as unknown as string).getTime()] = {
            customStyles: checkIfDayDisabled(dayToFill)
              ? customDisabledFillar
              : customFillar,
          }
        }
        setSelectedDays({
          [shouldReverseDate(start, end)
            ? Object.keys(selectedDays)[0]
            : day.timestamp]: {
            customStyles: startingDay,
          },
          [shouldReverseDate(start, end)
            ? day.timestamp
            : Object.keys(selectedDays)[0]]: {
            customStyles: endingDay,
          },
          ...fillerDate,
        })
      }
    }
  }

  const _onApply = useCallback(() => {
    const onApplyDays = Object.keys(selectedDays).map((date) => {
      const value = Number(date)
      return value
    })
    if (onApplyDays.length > 1) {
      const sortedOnApply = onApplyDays.sort()
      onApply &&
        onApply([sortedOnApply[0], sortedOnApply[sortedOnApply.length - 1]])
      return
    }
    onApply && onApply(onApplyDays)
  }, [selectedDays, onApply])

  const DayWrapper = ({
    date,
    state,
  }: {
    date: string & DateData
    state: string
  }) => {
    const today = dayjs(date.timestamp)
    const selectedDaysDayJS: { timestamp: string; dayjs: Dayjs }[] =
      Object.keys(selectedDays).map((timestamp) => ({
        timestamp,
        dayjs: dayjs(parseInt(timestamp)),
      }))

    const findSelectedDay: { timestamp: string; dayjs: any } | undefined =
      selectedDaysDayJS.find((selectedTimestamp) =>
        selectedTimestamp.dayjs.isSame(today, 'day'),
      )

    if (findSelectedDay) {
      const textColor = checkIfDayDisabled(dayjs(new Date(date.timestamp)))
        ? themeColors.calendarPicker.textInactive
        : themeColors.calendarPicker.textActive
      const isBold = state === 'today'
      return (
        <>
          <View style={selectedDays[findSelectedDay.timestamp]?.customStyles}>
            <Pressable
              onPress={() => {
                if (
                  !checkIfDayDisabled(
                    dayjs(new Date(findSelectedDay.timestamp)),
                  )
                ) {
                  handleDayPress(date)
                }
              }}
            >
              <Text
                style={{
                  color: textColor,
                  fontWeight: isBold ? 'bold' : 'normal',
                }}
                selectable={false} // Prevent text selection
              >
                {date.day.toString()}
              </Text>
            </Pressable>
          </View>
        </>
      )
    } else {
      const textColor =
        state === 'today'
          ? themeColors.calendarPicker.textToday
          : checkIfDayDisabled(dayjs(new Date(date.dateString)))
            ? themeColors.calendarPicker.textInactive
            : themeColors.calendarPicker.textMain
      const isBold = state === 'today'
      return (
        <>
          <View style={emptyDay}>
            <Pressable
              onPress={() => {
                if (!checkIfDayDisabled(dayjs(new Date(date.dateString)))) {
                  handleDayPress(date)
                }
              }}
              disabled={disabled}
            >
              <Text
                selectable={false} // Prevent text selection
                style={{
                  color: textColor,
                  fontWeight: isBold ? 'bold' : 'normal',
                }}
              >
                {date.day.toString()}
              </Text>
            </Pressable>
          </View>
        </>
      )
    }
  }

  const renderArrow = useCallback((direction: string) => {
    if (direction === 'left') {
      return <ArrowLeftIcon style={{ fill: 'white' }} />
    } else {
      return <ArrowRightIcon style={{ fill: 'white' }} />
    }
  }, [])

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View className="flex-1 bg-black/50 backdrop-blur-sm">
        <SafeAreaView className="flex-1">
        <View className="h-full justify-center m-5">
          <View className="w-full justify-end items-end mr-5">
            <Pressable onPress={handleCancel}>
              <CloseIcon />
            </Pressable>
          </View>
          <Calendar
            renderArrow={renderArrow}
            theme={theme}
            style={{ borderTopLeftRadius: 16, borderTopRightRadius: 16 }}
            modal
            mode="date"
            markingType={'custom'}
            markedDates={selectedDays}
            disabledDaysIndexes={nonWorkingDays}
            dayComponent={({ date, state }) => {
              return (
                <>{date && <DayWrapper date={date} state={state || ''} />}</>
              )
            }}
          />
          <View
            style={{
              borderBottomLeftRadius: 8,
              borderBottomRightRadius: 8,
              flexDirection: 'row',
              marginTop: -1,
              padding: 20,
              width: '100%',
              backgroundColor: '#fff',
              justifyContent: 'space-between',
            }}
          >
            <Pressable
              className="flex-1 rounded-[8px] justify-center items-center h-[42px] border-neutral border-0.5 bg-white mr-2"
              onPress={handleCancel}
            >
              <Text>{t('Calendar.clear')}</Text>
            </Pressable>
            <Pressable
              className="flex-1 rounded-[8px] justify-center items-center h-[42px] bg-mainAccent"
              onPress={_onApply}
            >
              <Text variant={TextVariantTypes.WHITE_17}>{t('Calendar.apply')}</Text>
            </Pressable>
          </View>
        </View>
              </SafeAreaView>
      </View>
    </Modal>
  )
}

export default CalendarPicker
