export const trimText = (text: string): string => {
  const allWords = text.split(' ')
  const truncatedWords = allWords.slice(10, 20)

  const sentenceLastWordIndex = truncatedWords.indexOf(
    truncatedWords.find(
      (word: string) =>
        word.includes('.') && word.indexOf('.') === word.length - 1,
    ) || '',
  )

  return sentenceLastWordIndex > 0
    ? `${allWords.slice(0, sentenceLastWordIndex + 11).join(' ')}[...]`
    : `${allWords.slice(0, 16).join(' ')}[...]`
}

export const shouldTrimText = (text: string): boolean =>
  text.split(' ').length > 20
