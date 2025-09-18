export const useProgressBetwenDates = (
  startDateRaw: Date | string | undefined,
  endDateRaw: Date | string | undefined
): number => {
  if (!startDateRaw || !endDateRaw) {
    return 0
  }
  const currentDate = new Date()
  const startDate = new Date(startDateRaw)
  const endDate = new Date(endDateRaw)
  if (endDate.getTime() < startDate.getTime()) {
    return 100
  }
  const totalDuration = endDate.getTime() - startDate.getTime()
  const elapsedDuration = currentDate.getTime() - startDate.getTime()
  const progress = (elapsedDuration / totalDuration) * 100

  return Math.min(Math.max(progress, 0), 100) // Ensure the value is between 0% and 100%
}
