export const formatDate = (date: string | Date): string => {
  const options: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }

  // Convert date to a Date object if it's a string
  const dateObj = typeof date === 'string' ? new Date(date) : date

  // Format the date using toLocaleString
  return dateObj.toLocaleString('pl', options)
}
