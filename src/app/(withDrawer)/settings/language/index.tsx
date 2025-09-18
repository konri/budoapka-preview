import { useMutation } from '@apollo/client'
import { useRouter } from 'expo-router'
import i18n from 'i18next'
import React, { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, SafeAreaView, ScrollView, View } from 'react-native'
import Animated, {
  FadeIn,
  FadeOut,
  LinearTransition,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'

import { CHANGE_LANG } from '../../../../apollo/queries/settings.schema'
import BackArrow from '../../../../assets/icons/backArrow.svg'
import Checkbox from '../../../../components/shared/Checkbox'
import HeaderNav from '../../../../components/shared/HeaderNav'
import Text from '../../../../components/shared/Text'
import { supportedLanguages } from '../../../../constants/supportedLanguages'
import { TextVariantTypes } from '../../../../constants/textVariants'
import { useUserStore } from '../../../../store/user'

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
    <ScrollView
      className="scrollbar-hide flex-1"
      contentContainerStyle={{
        flexGrow: 1,
        width: '100%',
        alignItems: 'center',
      }}>
      <View className="w-full  flex-1 rounded-[8px] py-3  lg:px-0">
        <View className="h-full  px-4 py-4">
          <Text className="px-2">{t('Settings.Language.selectLanguage')}</Text>

          <View className=" border-0.5 mb-3 mt-2 min-h-40px items-center rounded-[8px] border-neutral bg-white px-5 py-2 ">
            <Pressable
              onPress={() => setIsOpen(!isOpen)}
              className="w-full flex-row items-center justify-between">
              <Text variant={TextVariantTypes.DEFAULT_16}>{language}</Text>

              <View className="flex-row items-center justify-between">
                <Animated.View style={rotationStyle}>
                  <BackArrow width={8} height={15} />
                </Animated.View>
              </View>
            </Pressable>

            {isOpen && (
              <View className="w-full">
                <View className="border-0.5 my-2 border-neutral" />
                {supportedLanguages.map((lang) => (
                  <Pressable
                    onPress={() => handleLanguageSelect(lang)}
                    key={lang}
                    className="flex-row items-center justify-between py-2">
                    <View className="flex-column">
                      <Text variant={TextVariantTypes.DEFAULT_16}>{lang}</Text>
                    </View>
                    <Checkbox isSelected={language === lang} />
                  </Pressable>
                ))}
              </View>
            )}
          </View>
        </View>
      </View>
    </ScrollView>
  )
}

export default Language
