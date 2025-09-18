import { useCallback, useState } from 'react'
import { Dimensions, Pressable, ViewToken } from 'react-native'
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated'
import { accountTypeIds, accountTypeImages } from '@constants/accountType'
import Colors from '@constants/colors'
import AccountTypeImagesSlider from '@components/AccountTypeScreen/AccountTypeImagesSlider'
import AccountTypesBackground from '@components/AccountTypeScreen/AccountTypesBackground'
import AccountTypeName from '@components/AccountTypeScreen/AccountTypeName'
import AccountTypeDescription from '@components/AccountTypeScreen/AccountTypeDescription'
import AccountTypePaginationIndicator from '@components/AccountTypeScreen/AccountTypePaginationIndicator'
import SelectAccountTypeButton from '@components/AccountTypeScreen/SelectAccountTypeButton'
import { useTranslation } from 'react-i18next'
import { FetchResult, useApolloClient, useMutation } from '@apollo/client'
import {
  CREATE_CLIENT,
  CREATE_CONTRACTOR,
  CreateAccountMutationResponse,
} from '@/apollo/queries/register.schema'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useRouter } from 'expo-router'
import * as SecureStore from 'expo-secure-store'
import Toast from 'react-native-toast-message'
import { Config } from '@/config/appConfig'
import SlideInAnimationView from '@components/shared/SlideInAnimationView'
import { useUserStore } from '@store/user'
import {
  GET_CLIENT_CONTRACTOR_DETAILS,
  GetMyUserDetailsQueryResponse,
} from '@/apollo/queries/overview.schema'
import { useNotifications } from '@/services/notification'
import { useCompanyDetails } from '@/services/useCompanyDetails'
import { Image, View } from 'react-native'
import { isMobile } from '@/services/mobile.service'
import Title from '@/components/shared/Title'
import Text from '@/components/shared/Text'
import { TitleVariantTypes } from '@/constants/titleVariants'
import { TextVariantTypes } from '@/constants/textVariants'

const { width, height } = Dimensions.get('window')
const AccountTypeSlider = () => {
  const client = useApolloClient()

  const { t } = useTranslation()
  const router = useRouter()
  const { setup } = useNotifications()
  const { getOwnCompanyState } = useCompanyDetails()

  const setUser = useUserStore((state) => state.setUser)

  const [createClient] = useMutation(CREATE_CLIENT)
  const [createContractor] = useMutation(CREATE_CONTRACTOR)

  const [visibleItemId, setVisibleItemId] = useState<string>(accountTypeIds[0])
  const [isImageLoaded, setIsImageLoaded] = useState(false)

  const progress = useSharedValue(0)

  const textColor = useAnimatedStyle(() => ({
    color: interpolateColor(
      progress.value,
      [0, 50, 100],
      [Colors.mainFont, Colors.white, Colors.mainFont],
    ),
  }))

  const handleViewableItemsChanged = useCallback(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      setVisibleItemId(viewableItems[0].item || accountTypeIds[0])
    },
    [],
  )

  const navigateToOverview = useCallback(
    async (
      res: FetchResult<CreateAccountMutationResponse>,
      mutationName: string,
    ) => {
      if (res.data) {
        const token = res.data[mutationName].token
        SecureStore.setItem(Config.TOKEN_KEY, token)

        const { data } = await client.query<GetMyUserDetailsQueryResponse>({
          query: GET_CLIENT_CONTRACTOR_DETAILS,
          context: {
            headers: {
              authorization: `Bearer ${token}`,
            },
          },
          fetchPolicy: 'no-cache',
        })

        setUser(data.getMyUserDetails)
        getOwnCompanyState()
        setup()

        if (router.canDismiss()) router.dismissAll()
        router.replace('/overview')
      } else {
        Toast.show({
          type: 'error',
          text1: t('Register.wrongRegisterTitle'),
          text2: t('Register.wrongRegisterInternalError'),
          position: 'bottom',
        })
      }
    },
    [router],
  )

  const handleRegisterError = useCallback(
    (error) => {
      console.error(error)
      Toast.show({
        type: 'error',
        text1: t('Register.wrongRegisterTitle'),
        text2: t('Register.wrongRegisterInternalError'),
        position: 'bottom',
      })
    },
    [t],
  )

  const handleSelect = useCallback((selectedItemId?: string) => {
    const itemIdToUse = selectedItemId || visibleItemId
    
    switch (itemIdToUse) {
      // client
      case accountTypeIds[0]: {
        createClient()
          .then((res: FetchResult<CreateAccountMutationResponse>) => {
            navigateToOverview(res, 'createClient')
          })
          .catch(handleRegisterError)
        break
      }
      // owner
      case accountTypeIds[1]: {
        router.replace('/register/accountType/companyOwner')
        break
      }
      // contractor/cooperator
      case accountTypeIds[2]: {
        createContractor()
          .then((res: FetchResult<CreateAccountMutationResponse>) =>
            navigateToOverview(res, 'createCooperator'),
          )
          .catch(handleRegisterError)
        break
      }
      default: {
        break
      }
    }
  }, [visibleItemId, router, accountTypeIds, navigateToOverview])

  if (isMobile) {
    return (
    <SlideInAnimationView isContentLoaded={isImageLoaded}>
    <AccountTypesBackground progress={progress} />
    <View className="items-center ">
      <Animated.Text style={[{ fontSize: 17, marginTop: 20 }, textColor]}>
        {t('Register.AccountType.choosePlan')}
      </Animated.Text>

      <AccountTypeName progress={progress} visibleItemId={visibleItemId} />

      <AccountTypeImagesSlider
        progress={progress}
        handleViewableItemsChanged={handleViewableItemsChanged}
        setIsImageLoaded={setIsImageLoaded}
      />

      <AccountTypeDescription
        description={t(`Register.AccountType.${visibleItemId}Description`)}
        textColor={textColor}
      />

      <AccountTypePaginationIndicator progress={progress} />

      <SelectAccountTypeButton handleSelect={() =>handleSelect(visibleItemId)} />
    </View>
  </SlideInAnimationView>
  )
  }

  return (
    <View className="flex-1 w-full flex-row items-center justify-center gap-4 p-8">
      {accountTypeIds.map((itemId) => (
        <View
          key={itemId} // Use itemId instead of index for better React key stability
          className="flex h-full w-full items-center justify-between rounded-[8px] px-2 md:w-[200px] lg:w-[400px] lg:bg-white lg:px-6 py-4">
             <Title variant={TitleVariantTypes.MAIN_ACCENT} numberOfLines={2} size={'text-small50'}>
              {t(`Register.AccountType.${itemId}`)}
              </Title>
              <Image
                source={accountTypeImages[itemId]}
                style={{
                  resizeMode: 'contain',
                  height: height * 0.40,
                  zIndex: 10,
                }}
              onLoad={() => setIsImageLoaded(true)}
     />
      <Text variant={TextVariantTypes.DEFAULT_14} >
        {t(`Register.AccountType.${itemId}Description`)}
      </Text>
      <Pressable onPress={() => handleSelect(itemId)} className="mb-2 mt-4 w-full ">
      <View
        className={
          'w-full h-40px bg-mainAccent rounded-[8px] justify-center items-center'
        }
      >
        <Text variant={TextVariantTypes.WHITE_17}>
          {t('Register.AccountType.select')}
        </Text>
      </View>
    </Pressable>
        </View>
      ))}
    </View>
  )
}

export default AccountTypeSlider
