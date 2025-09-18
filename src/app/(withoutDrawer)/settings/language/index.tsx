import { Pressable, SafeAreaView, View } from 'react-native'
import { useRouter } from 'expo-router'
import { useTranslation } from 'react-i18next'
import React, { useCallback, useEffect, useState } from 'react'
import HeaderNav from '@components/shared/HeaderNav'
import Animated, {
  FadeIn,
  FadeOut,
  LinearTransition,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import BackArrow from '@assets/icons/backArrow.svg'
import Checkbox from '@components/shared/Checkbox'
import { supportedLanguages } from '@constants/supportedLanguages'
import { useMutation } from '@apollo/client'
import { CHANGE_LANG } from '@/apollo/queries/settings.schema'
import { useUserStore } from '@store/user'
import i18n from "i18next";

const Language = () => {
  const router = useRouter()
  const { t } = useTranslation()

  const language = useUserStore((state) => state.language)
  const setLang = useUserStore((state) => state.setLanguage)
  const [changeLanguage] = useMutation(CHANGE_LANG)

  const [isOpen, setIsOpen] = useState(false)

  const rotation = useSharedValue(270)

  const rotationStyle = useAnimatedStyle(() => ({
    transform: [
      {
        rotate: `${rotation.value}deg`,
      },
    ],
  }))

  console.log('pkb734 lang, language')

  const handleLanguageSelect = (lang: string) => {
    changeLanguage({ variables: { code: lang } })
      .then(() => {
        setLang(lang)
        void i18n.changeLanguage(lang.toLowerCase())
      })
      .catch((error) => {
        console.error(error)
      })
      .finally(() => {
        setIsOpen(false)
      })
  }

  const goBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back()
    }
  }, [])

  useEffect(() => {
    if (isOpen) {
      rotation.value = withTiming(90)
    } else {
      rotation.value = withTiming(270)
    }
  }, [isOpen])

  return (
    <SafeAreaView>
      <View className="px-7">
        <HeaderNav label={t('Settings.language')} goBackCallback={goBack} />
      </View>

      <Text className="px-7">{t('Settings.Language.selectLanguage')}</Text>

      <Animated.View
        layout={LinearTransition}
        className=" mx-7 shadow-xl rounded-20px border-0.5 border-neutral bg-white min-h-40px items-center py-2 px-5 mt-2 mb-3"
      >
        <Pressable
          onPress={() => setIsOpen(!isOpen)}
          className="w-full flex-row justify-between items-center"
        >
          <Text variant={TextVariantTypes.DEFAULT_16}>{language}</Text>

          <View className="flex-row justify-between items-center">
            <Animated.View style={rotationStyle}>
              <BackArrow width={8} height={15} />
            </Animated.View>
          </View>
        </Pressable>

        {isOpen && (
          <Animated.View entering={FadeIn} className="w-full" exiting={FadeOut}>
            <View className="border-0.5 border-neutral my-2" />
            {supportedLanguages.map((lang) => (
              <Pressable
                onPress={() => handleLanguageSelect(lang)}
                key={lang}
                className="flex-row justify-between items-center py-2"
              >
                <View className="flex-column">
                  <Text variant={TextVariantTypes.DEFAULT_16}>{lang}</Text>
                </View>
                <Checkbox isSelected={language === lang} />
              </Pressable>
            ))}
          </Animated.View>
        )}
      </Animated.View>
    </SafeAreaView>
  )
}

export default Language
