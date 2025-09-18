export const useCalculateDaysBetweenDates = (
  startDateRaw: Date | string,
  endDateRaw: Date | string | undefined
): number => {
  const startDate = typeof startDateRaw === 'string' ? new Date(startDateRaw) : startDateRaw
  const endDate = typeof endDateRaw === 'string' ? new Date(endDateRaw) : endDateRaw
  if (endDate === undefined || isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
    return 0
  }

  const timeDifference = endDate.getTime() - startDate.getTime()
  return Math.ceil(timeDifference / (1000 * 3600 * 24))
}
