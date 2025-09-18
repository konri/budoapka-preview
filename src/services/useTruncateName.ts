export const useTruncateName = (
  name: string,
  maxLength: number = 12,
): string => {
  if (name.length > maxLength) {
    return `${name.substring(0, maxLength)}...`
  }
  return name
}
