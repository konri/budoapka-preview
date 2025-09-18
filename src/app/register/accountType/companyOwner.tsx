import React, { useCallback, useRef, useState, useMemo } from 'react'
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  View,
  TextInput,
  Keyboard,
  Dimensions,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import Colors from '@constants/colors'
import DismissKeyboardView from '@components/shared/DismissKeyboardView'
import { useTranslation } from 'react-i18next'
import InputWithLabel from '@components/shared/InputWithLabel'
import { FetchResult, useApolloClient, useMutation } from '@apollo/client'
import {
  CREATE_COMPANY_AND_MAKE_USER_OWNER,
  CreateAccountMutationResponse,
} from '@/apollo/queries/register.schema'
import { Spinner } from '@ui-kitten/components'
import ImagePicker from '@components/RegisterScreen/ImagePicker'
import * as SecureStore from 'expo-secure-store'
import { Config } from '@config/appConfig'
import { useRouter } from 'expo-router'
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view'
import { useUserStore } from '@store/user'
import {
  GET_CLIENT_CONTRACTOR_DETAILS,
  GetMyUserDetailsQueryResponse,
} from '@/apollo/queries/overview.schema'
import { useNotifications } from '@/services/notification'
import { useCompanyDetails } from '@/services/useCompanyDetails'
import CitiesOperate from '@components/RegisterScreen/CitiesOperate'
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import { useUploadFilesStore } from '@store/uploadFiles'
import FilePicker from '@components/OverviewScreen/FilePicker'

const CompanyOwner = () => {
  const { t } = useTranslation()
  const client = useApolloClient()
  const router = useRouter()
  const { setup } = useNotifications()
  const { getOwnCompanyState } = useCompanyDetails()
  const [uploading, setUploading] = useState(false)

  const setUser = useUserStore((state) => state.setUser)

  const [registerAndMakeUserOwner, { loading }] = useMutation(
    CREATE_COMPANY_AND_MAKE_USER_OWNER,
  )

  // Device detection for responsive keyboard handling
  const { isIPhone, isIPad } = useMemo(() => {
    
    const { width, height } = Dimensions.get('window')
    const minDimension = Math.min(width, height)
    const maxDimension = Math.max(width, height)
    
    // iPhone characteristics: smaller screen
    const isIPhone = minDimension < 500 || maxDimension < 700
    // iPad characteristics: larger screen
    const isIPad = !isIPhone
    
    return { isIPhone, isIPad }
  }, [])

  // Responsive keyboard scroll values
  const keyboardScrollConfig = useMemo(() => {
    if (isIPad) {
      return {
        extraHeight: -200,
        extraScrollHeight: -300, // Less negative (more scroll) for iPad
      }
    } else {
      return {
        extraHeight: -200,
        extraScrollHeight: -200, // More negative (less scroll) for iPhone/mobile
      }
    }
  }, [isIPad])

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [slug, setSlug] = useState('')
  const [logoId, setLogoId] = useState<string | null>(null)
  const [address, setAddress] = useState('')
  const [city, setCity] = useState('')
  const [postalCode, setPostalCode] = useState('')
  const [country, setCountry] = useState('')
  const [taxId, setTaxId] = useState('')
  const [email, setEmail] = useState('')
  const [facebook, setFacebook] = useState('')
  const [instagram, setInstagram] = useState('')
  const [tiktok, setTiktok] = useState('')
  const [phone, setPhone] = useState('')
  const [website, setWebsite] = useState('')
  const [cityOperate, setCityOperate] = useState<string[]>([])

  const [postalCodeError, setPostalCodeError] = useState('')
  const [slugError, setSlugError] = useState('')
  const [emailError, setEmailError] = useState('')
  const [phoneError, setPhoneError] = useState('')
  const [websiteError, setWebsiteError] = useState('')
  const [instagramError, setInstagramError] = useState('')
  const [tiktokError, setTiktokError] = useState('')
  const [facebookError, setFacebookError] = useState('')

  const uploadedFilesWithIds = useUploadFilesStore(
    (state) => state.selectedFiles,
  )
  const uploadedFiles = useUploadFilesStore((state) => state.selectedFiles)
    .filter((file) => !!file.id)
    .map((file) => file.id)
  const clearUploadedFiles = useUploadFilesStore((state) => state.clearStore)

  const validatePostalCode = (code: string) => {
    const postalCodeRegex = /^[0-9]{2}-?[0-9]{3}$/
    return postalCodeRegex.test(code)
  }

  const validateSlug = (slug: string) => {
    const slugRegex = /^[a-zA-Z0-9-]{3,}$/
    return slugRegex.test(slug)
  }

  const handlePostalCodeChange = (code: string) => {
    setPostalCode(code)
    if (!validatePostalCode(code)) {
      setPostalCodeError(t('Register.errors.postalCode'))
    } else {
      setPostalCodeError('')
    }
  }

  const handleSlugChange = (slug: string) => {
    setSlug(slug)
    if (!validateSlug(slug)) {
      setSlugError(t('Register.AccountType.CompanyOwner.slugError'))
    } else {
      setSlugError('')
    }
  }

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }

  const handleEmailChange = (email: string) => {
    setEmail(email)
    if (!validateEmail(email)) {
      setEmailError(t('Register.errors.email'))
    } else {
      setEmailError('')
    }
  }

  const canRegister =
    name &&
    address &&
    city &&
    postalCode &&
    !postalCodeError &&
    !slugError &&
    country &&
    !uploading &&
    cityOperate.length &&
    uploadedFilesWithIds.length === uploadedFiles.length

  const handleRegister = useCallback(() => {
    registerAndMakeUserOwner({
      variables: {
        name,
        taxId,
        address,
        city,
        postalCode,
        country,
        phone,
        website,
        description,
        cityOperate,
        logoId,
        email,
        facebook,
        instagram,
        tiktok,
        slug,
        portfolio: uploadedFiles,
      },
    })
      .then(async (res: FetchResult<CreateAccountMutationResponse>) => {
        if (res.data) {
          const token = res.data['createCompanyAndMakeUserOwner'].token
          await SecureStore.setItemAsync(Config.TOKEN_KEY, token)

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
          clearUploadedFiles()

          setTimeout(setup, 1500)
          if (router.canDismiss()) router.dismissAll()
          router.replace('/subscription')
        }
      })
      .catch((e) => {
        console.log('idk', e)
      })
  }, [
    name,
    taxId,
    address,
    city,
    postalCode,
    country,
    phone,
    website,
    cityOperate,
    logoId,
    email,
    facebook,
    instagram,
    tiktok,
    slug,
    uploadedFiles,
    setup,
  ])

  const isFocused = useSharedValue(false)

  const animatedStyle = useAnimatedStyle(() => {
    return {
      minHeight: withTiming(isFocused.value ? 100 : 40, { duration: 300 }),
    }
  })

  const addressRef = useRef<TextInput>(null)
  const cityRef = useRef<TextInput>(null)
  const postalCodeRef = useRef<TextInput>(null)
  const countryRef = useRef<TextInput>(null)
  const emailRef = useRef<TextInput>(null)
  const phoneRef = useRef<TextInput>(null)
  const taxIdRef = useRef<TextInput>(null)
  const websiteRef = useRef<TextInput>(null)
  const facebookRef = useRef<TextInput>(null)
  const instagramRef = useRef<TextInput>(null)
  const tiktokRef = useRef<TextInput>(null)
  const slugRef = useRef<TextInput>(null)
  const descriptionRef = useRef<TextInput>(null)

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ flex: 1 }}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 120 : 20}
    >
      <DismissKeyboardView>
        <KeyboardAwareScrollView 
          extraHeight={keyboardScrollConfig.extraHeight}
          extraScrollHeight={keyboardScrollConfig.extraScrollHeight}
        >
          <View className="px-2">
            <Text
              variant={TextVariantTypes.DEFAULT_17}
              className="text-center m-4"
            >
              {t('Register.AccountType.CompanyOwner.registerCompany')}
            </Text>
            <InputWithLabel
              inputLabel={t('Register.AccountType.CompanyOwner.name')}
              value={name}
              handleValueChange={setName}
              required
              returnKeyType="next"
              onSubmitEditing={() => descriptionRef.current?.focus()}
              autoComplete={'name'}
            />
            <View>
              <Text variant={TextVariantTypes.INPUT_LABEL} className="mb-3">
                {t('Overview.PostUpdate.description')}*
              </Text>
              <Animated.View
                style={[
                  animatedStyle,
                  {
                    maxHeight: 150,
                    borderRadius: 8,
                    borderWidth: 1,
                    borderColor: '#ccc',
                    paddingLeft: 10,
                    backgroundColor: '#fff',
                    marginBottom: 16,
                  },
                ]}
              >
                <TextInput
                  ref={descriptionRef}
                  style={{
                    fontSize: 16,
                    paddingVertical: 8,
                    backgroundColor: 'transparent',
                    width: '100%',
                  }}
                  value={description}
                  onChangeText={(val) => setDescription(val)}
                  placeholder={t('Overview.PostUpdate.descriptionPlaceholder')}
                  placeholderTextColor={'#aeaeae'}
                  multiline
                  
                  onFocus={() => (isFocused.value = true)}
                  onBlur={() => (isFocused.value = false)}
                  returnKeyType="done"
                  blurOnSubmit={true}
                  onSubmitEditing={() => {
                    Keyboard.dismiss()
                    addressRef.current?.focus()
                  }}
                />
              </Animated.View>
            </View>
            <InputWithLabel
              inputLabel={t('Register.AccountType.CompanyOwner.address')}
              value={address}
              handleValueChange={setAddress}
              required
              ref={addressRef}
              returnKeyType="next"
              onSubmitEditing={() => cityRef.current?.focus()}
              autoComplete="address-line1"
            />
            <InputWithLabel
              inputLabel={t('Register.AccountType.CompanyOwner.city')}
              value={city}
              handleValueChange={setCity}
              required
              ref={cityRef}
              returnKeyType="next"
              onSubmitEditing={() => postalCodeRef.current?.focus()}
              autoComplete="postal-address-region"
            />
            <InputWithLabel
              inputLabel={t('Register.AccountType.CompanyOwner.postalCode')}
              value={postalCode}
              handleValueChange={handlePostalCodeChange}
              required
              ref={postalCodeRef}
              returnKeyType="next"
              onSubmitEditing={() => countryRef.current?.focus()}
              keyboardType="numeric"
              errorMessage={postalCodeError}
              showErrorMessage={!!postalCodeError}
              autoComplete="postal-code"
            />
            <InputWithLabel
              inputLabel={t('Register.AccountType.CompanyOwner.country')}
              value={country}
              handleValueChange={setCountry}
              required
              ref={countryRef}
              returnKeyType="next"
              onSubmitEditing={() => emailRef.current?.focus()}
              autoComplete="postal-address-country"
            />
            <CitiesOperate
              citiesOperate={cityOperate}
              setCitiesOperate={setCityOperate}
            />
            <View className="flex flex-row justify-between items-center py-4">
              <Text variant={TextVariantTypes.DEFAULT_16}>
                {t('Register.AccountType.CompanyOwner.otherDetails')}
              </Text>
              <View className="flex-1 ml-3 border-0.5 h-0 border-neutral" />
            </View>
            <InputWithLabel
              inputLabel={t('Register.AccountType.CompanyOwner.email')}
              value={email}
              handleValueChange={handleEmailChange}
              ref={emailRef}
              returnKeyType="next"
              onSubmitEditing={() => phoneRef.current?.focus()}
              keyboardType="email-address"
              errorMessage={emailError}
              showErrorMessage={!!emailError}
              autoComplete="email"
            />
            <InputWithLabel
              inputLabel={t('Register.AccountType.CompanyOwner.phone')}
              value={phone}
              handleValueChange={(val) => {
                setPhone(val)
                if (!/^[0-9]{10,15}$/.test(val)) {
                  setPhoneError(t('Register.errors.phone'))
                } else {
                  setPhoneError('')
                }
              }}
              keyboardType="phone-pad"
              ref={phoneRef}
              returnKeyType="next"
              onSubmitEditing={() => taxIdRef.current?.focus()}
              errorMessage={phoneError}
              showErrorMessage={!!phoneError}
              autoComplete="tel"
            />
            <InputWithLabel
              inputLabel={t('Register.AccountType.CompanyOwner.tax')}
              value={taxId}
              handleValueChange={setTaxId}
              ref={taxIdRef}
              returnKeyType="next"
              onSubmitEditing={() => slugRef.current?.focus()}
            />
            <ImagePicker
              logoId={logoId}
              setLogoId={setLogoId}
              uploading={setUploading}
            />

            <InputWithLabel
              inputLabel={t('Register.AccountType.CompanyOwner.slug')}
              value={slug}
              handleValueChange={handleSlugChange}
              ref={slugRef}
              returnKeyType="next"
              errorMessage={slugError}
              showErrorMessage={!!slugError}
              onSubmitEditing={() => websiteRef.current?.focus()}
            />
            <InputWithLabel
              inputLabel={t('Register.AccountType.CompanyOwner.website')}
              value={website}
              handleValueChange={(val) => {
                setWebsite(val)
                if (
                  !/^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?$/.test(
                    val,
                  )
                ) {
                  setWebsiteError(t('Register.errors.website'))
                } else {
                  setWebsiteError('')
                }
              }}
              ref={websiteRef}
              returnKeyType="next"
              onSubmitEditing={() => facebookRef.current?.focus()}
              keyboardType="url"
              errorMessage={websiteError}
              showErrorMessage={!!websiteError}
            />
            <InputWithLabel
              inputLabel={t('Register.AccountType.CompanyOwner.facebook')}
              value={facebook}
              handleValueChange={(val) => {
                setFacebook(val)
                if (
                  !/^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?$/.test(
                    val,
                  )
                ) {
                  setFacebookError(t('Register.errors.facebook'))
                } else {
                  setFacebookError('')
                }
              }}
              ref={facebookRef}
              returnKeyType="next"
              onSubmitEditing={() => instagramRef.current?.focus()}
              keyboardType="url"
              errorMessage={facebookError}
              showErrorMessage={!!facebookError}
            />
            <InputWithLabel
              inputLabel={t('Register.AccountType.CompanyOwner.instagram')}
              value={instagram}
              handleValueChange={(val) => {
                setInstagram(val)
                if (
                  !/^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?$/.test(
                    val,
                  )
                ) {
                  setInstagramError(t('Register.errors.instagram'))
                } else {
                  setInstagramError('')
                }
              }}
              ref={instagramRef}
              returnKeyType="next"
              onSubmitEditing={() => tiktokRef.current?.focus()}
              keyboardType="url"
              errorMessage={instagramError}
              showErrorMessage={!!instagramError}
            />
            <InputWithLabel
              inputLabel={t('Register.AccountType.CompanyOwner.tiktok')}
              value={tiktok}
              handleValueChange={(val) => {
                setTiktok(val)
                if (
                  !/^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?$/.test(
                    val,
                  )
                ) {
                  setTiktokError(t('Register.errors.tiktok'))
                } else {
                  setTiktokError('')
                }
              }}
              ref={tiktokRef}
              returnKeyType="done"
              keyboardType="url"
              errorMessage={tiktokError}
              showErrorMessage={!!tiktokError}
            />
            <View className="h-5" />
            <Text
              variant={TextVariantTypes.DEFAULT_17}
              className="text-center m-2"
            >
              {t('Register.AccountType.CompanyOwner.portfolio')}
            </Text>

            <FilePicker
              setIsOpen={() => {}}
              onlyImages
              selectionImageLimit={6}
            />

            <Text variant={TextVariantTypes.NEUTRAL_12}>
              {t('Register.AccountType.CompanyOwner.maxPorfolio')}
            </Text>
          </View>
        </KeyboardAwareScrollView>
        <View className="px-7 py-7">
          <Pressable
            className="bg-mainAccent rounded-[8px] h-40px justify-center items-center"
            disabled={!canRegister}
            style={{
              backgroundColor: canRegister
                ? Colors.mainAccent
                : Colors.inactive,
            }}
            onPress={() => handleRegister()}
          >
            <Text variant={TextVariantTypes.WHITE_17}>
              {loading ? (
                <Spinner status="control" />
              ) : (
                t('Register.AccountType.CompanyOwner.register')
              )}
            </Text>
          </Pressable>
        </View>
      </DismissKeyboardView>
    </KeyboardAvoidingView>
  )
}

export default CompanyOwner
