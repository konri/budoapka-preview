export const supportedLanguages = ['EN', 'PL']

export const isLanguageSupported = (language: string): boolean => {
  return supportedLanguages.includes(language)
}
