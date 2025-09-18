export enum TitleVariantTypes {
  DEFAULT,
  INTRO_ANIMATION,
  MAIN_ACCENT,
}

export const TitleVariant = {
  [TitleVariantTypes.DEFAULT]: 'text-mainFont',
  [TitleVariantTypes.INTRO_ANIMATION]: 'text-white',
  [TitleVariantTypes.MAIN_ACCENT]: 'text-mainAccent',
}
