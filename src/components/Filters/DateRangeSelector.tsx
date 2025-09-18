import CalendarIcon from '@assets/icons/calendar.svg'
import CalendarPicker from '@components/Calendar/Calendar'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import React from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, View } from 'react-native'

export interface FilterSelectorItem {
  id: string
  title: string
}

interface DateRangeSelectorProps {
  name?: string
  dateRanges: Date[]
  onSelect: (dateRanges: Date[]) => void
}

export const formatDate = (date: Date) => {
  const day = date.getDate().toString().padStart(2, '0')
  const month = (date.getMonth() + 1).toString().padStart(2, '0')
  const year = date.getFullYear()

  return `${day}.${month}.${year}`
}

export const formatDateWithFullDay = (date: Date, locale: string): string => {
  return new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(date)
}

export const formatDateWithHour = (date: Date, locale: string): string => {
  return new Intl.DateTimeFormat(locale, {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

export const formatDateHoursAndMinutes = (
  date: Date,
  locale: string,
): string => {
  return new Intl.DateTimeFormat(locale, {
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

const DateRangeSelector = ({
  name,
  dateRanges,
  onSelect,
}: DateRangeSelectorProps) => {
  const { t } = useTranslation()
  const [showCalendar, setShowCalendar] = React.useState(false)

  const onClear = () => {
    onSelect([])
    setShowCalendar(false)
  }
  const onApply = (selectedDays: number[]) => {
    onSelect(selectedDays.map((date) => new Date(date)))
    setShowCalendar(false)
  }
  return (
    <>
      <Pressable onPress={() => setShowCalendar(true)}>
        {name && (
          <View className="flex-row  items-center mb-2">
            <Text variant={TextVariantTypes.DEFAULT_18}>{name}</Text>
          </View>
        )}
        <View className="w-full flex-row flex-wrap gap-x-2">
          <View className="h-[40px] border border-1 border-[#ccc]  w-full lg:w-[100px] flex-row items-center justify-between rounded-[8px] border-neutral bg-white px-2 ">
            <CalendarIcon />
            <Text
              variant={TextVariantTypes.NEUTRAL_12}
              className="ml-1 w-90%"
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {dateRanges[0] ? formatDate(dateRanges[0]) : t('Calendar.from')}
            </Text>
          </View>

          <View className="h-[40px] border border-1 border-[#ccc] w-full lg:w-[100px] flex-row items-center justify-between rounded-[8px] border-neutral bg-white px-2">
            <CalendarIcon />
            <Text
              variant={TextVariantTypes.NEUTRAL_12}
              className="ml-1 w-90%"
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {dateRanges[1] ? formatDate(dateRanges[1]) : t('Calendar.to')}
            </Text>
          </View>
        </View>
      </Pressable>
      <CalendarPicker
        nonWorkingDays={[]}
        visible={showCalendar}
        selectedDates={dateRanges.map((date) => date.getTime())}
        onApply={onApply}
        onClear={onClear}
        onCancel={() => setShowCalendar(false)}
      />
    </>
  )
}

export default DateRangeSelector
