import React, { useEffect } from 'react'
import SignInSocialButton from '@components/HelloScreen/SignInSocialButton'
import { SocialType } from '@constants/socialType'
import EmailRegisterButton from '@components/HelloScreen/EmailRegisterButton'
import { Link, useRouter } from 'expo-router'
import Logo from '@assets/img/logo_budoapka_dark.svg'
import { Spinner } from '@ui-kitten/components'
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated'
import { Dimensions, Platform, SafeAreaView, View } from 'react-native'
import Title from '@components/shared/Title'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import { useTranslation } from 'react-i18next'
import useAppleProvider from '@/services/useAppleLogin'
import useExternalProvider from '@/services/useExternalSignInProvider'
import { AuthorizationType } from '@/services/SocialAuthorizationConfigProviders'
import { useNotifications } from '@/services/notification'
import { useQuery } from '@apollo/client'
import {
  GET_MY_USER_DETAILS,
  GetMyUserDetailsQueryResponse,
} from '@/apollo/queries/overview.schema'
import { useCompanyDetails } from '@/services/useCompanyDetails'
import { useUserStore } from '@store/user'
import {useDrawerServiceContext} from "@components/DrawerService/DrawerServiceProvider";

const { width } = Dimensions.get('window')

const HelloViewContent = () => {
  const { setDrawerOpen } = useDrawerServiceContext()
  const wrapperOffset = useSharedValue(width)
  const { t } = useTranslation()
  const appleLogin = useAppleProvider()
  const googleLogin = useExternalProvider(AuthorizationType.google)
  const slideInAnimation = useAnimatedStyle(() => ({
    left: wrapperOffset.value,
  }))
  const { getOwnCompanyState } = useCompanyDetails()
  const router = useRouter()

  const setUser = useUserStore((state) => state.setUser)

  const { data: getMyUserDetailsData, loading: getMyUserDetailsLoading } =
    useQuery<GetMyUserDetailsQueryResponse>(GET_MY_USER_DETAILS, {
      fetchPolicy: 'no-cache',
    })

  const { setup } = useNotifications()
  useEffect(() => {
    if (!getMyUserDetailsLoading) {
      if (getMyUserDetailsData?.getMyUserDetails) {
        setup()
        setUser(getMyUserDetailsData.getMyUserDetails)
        console.log(
          'setUser(getMyUserDetailsData.getMyUserDetails)',
          getMyUserDetailsData.getMyUserDetails,
        )
        setTimeout(() => {
          getOwnCompanyState()
          setDrawerOpen(false)
          router.replace('/overview/')
        }, 1000)
      } else {
        wrapperOffset.value = withDelay(
          2000,
          withTiming(0, {
            duration: 500,
            easing: Easing.out(Easing.quad),
          }),
        )
        setTimeout(() => {
          setDrawerOpen(false)
        }, 2000)
      }
    }
  }, [getMyUserDetailsData, getMyUserDetailsLoading])

  return (
    <Animated.View
      className="absolute flex-1 w-full justify-center items-center bg-mainBg px-2"
      style={[slideInAnimation]}
    >
        <View className="flex-5 justify-center pt-10%">
          <Title>{t('Hello.hello')}</Title>
          <Text>{t('Hello.signIn')}</Text>
        </View>

        <View className="flex items-center py-10% flex-col">
          <View className="mt-5">
            {Platform.OS === 'ios' && (
              <SignInSocialButton
                onPressHandler={() => appleLogin()}
                socialType={SocialType.Apple}
              />
            )}
          </View>
          <View className="mt-5">
            <SignInSocialButton
              onPressHandler={() => googleLogin()}
              socialType={SocialType.Google}
            />
          </View>
          <View className="mt-5">
            <EmailRegisterButton />
          </View>
        </View>

        <View className="w-full flex-row justify-between items-center border-t-2 border-t-inactive">
          <Text variant={TextVariantTypes.DEFAULT_16}>
            {t('Hello.alreadyRegistered')}
          </Text>
          <Link replace href={'/login/'}>
            <Text variant={TextVariantTypes.MAIN_ACCENT_16}>
              {t('Hello.logIn')}
            </Text>
          </Link>
        </View>
    </Animated.View>
  )
}

export default HelloViewContent
