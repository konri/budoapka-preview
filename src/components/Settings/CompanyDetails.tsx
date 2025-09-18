import { useMutation } from '@apollo/client'
import EditProfileIcon from '@assets/icons/settings/edit.svg'
import Button from '@components/Button/Button'
import FilePicker from '@components/OverviewScreen/FilePicker'
import ImagePicker from '@components/RegisterScreen/ImagePicker'
import CitiesOperate from '@components/Settings/CitiesOperate'
import Divider from '@components/shared/Divider'
import InputWithLabel from '@components/shared/InputWithLabel'
import Text from '@components/shared/Text'
import { Config } from '@config/appConfig'
import { TextVariantTypes } from '@constants/textVariants'
import { useCompanyStore } from '@store/company'
import { SelectedFileState, useUploadFilesStore } from '@store/uploadFiles'
import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react'
import { useTranslation } from 'react-i18next'
import { Keyboard, Pressable, TextInput, View } from 'react-native'
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import Toast from 'react-native-toast-message'

import { UPDATE_COMPANY } from '@/apollo/queries/company.schema'
import { UploadedFileDto } from '@/apollo/shared/model'
import CopyIcon from '@assets/icons/copy.svg'
import * as Clipboard from 'expo-clipboard'

const CompanyDetails = forwardRef((props, ref) => {
  useImperativeHandle(ref, () => ({
    handleUpdateCompany,
  }))

  const { t } = useTranslation()

  const [updateCompanyMutation] = useMutation(UPDATE_COMPANY)

  const name = useCompanyStore((state) => state.name)
  const address = useCompanyStore((state) => state.address)
  const city = useCompanyStore((state) => state.city)
  const description = useCompanyStore((state) => state.description)
  const portfolio = useCompanyStore((state) => state.portfolio)
  const slug = useCompanyStore((state) => state.slug)
  const postalCode = useCompanyStore((state) => state.postalCode)
  const country = useCompanyStore((state) => state.country)
  const email = useCompanyStore((state) => state.email)
  const phone = useCompanyStore((state) => state.phone)
  const taxId = useCompanyStore((state) => state.taxId)
  const logo = useCompanyStore((state) => state.logo)
  const website = useCompanyStore((state) => state.website)
  const facebook = useCompanyStore((state) => state.facebook)
  const instagram = useCompanyStore((state) => state.instagram)
  const tiktok = useCompanyStore((state) => state.tiktok)
  const cityOperate = useCompanyStore((state) => state.cityOperate)

  const updateCompany = useCompanyStore((state) => state.updateCompany)

  const [nameValue, setNameValue] = useState(name)
  const [addressValue, setAddressValue] = useState(address)
  const [cityValue, setCityValue] = useState(city)
  const [postalCodeValue, setPostalCodeValue] = useState(postalCode || '')
  const [countryValue, setCountryValue] = useState(country)
  const [emailValue, setEmailValue] = useState(email || '')
  const [phoneValue, setPhoneValue] = useState(phone || '')
  const [taxValue, setTaxValue] = useState(taxId || '')
  const [logoId, setLogoId] = useState<string | null>(logo?.id || null)
  const [slugValue, setSlugValue] = useState(slug || '')
  const [descriptionValue, setDescriptionValue] = useState(description || '')
  const [logoRes, setLogoRes] = useState<UploadedFileDto | null>(logo || null)
  const [websiteValue, setWebsiteValue] = useState(website || '')
  const [facebookValue, setFacebookValue] = useState(facebook || '')
  const [instagramValue, setInstagramValue] = useState(instagram || '')
  const [tiktokValue, setTiktokValue] = useState(tiktok || '')

  useEffect(() => {
    setNameValue(name)
    setAddressValue(address)
    setCityValue(city)
    setPostalCodeValue(postalCode || '')
    setCountryValue(country)
    setEmailValue(email || '')
    setPhoneValue(phone || '')
    setTaxValue(taxId || '')
    setLogoId(logo?.id || null)
    setSlugValue(slug || '')
    setDescriptionValue(description || '')
    setLogoRes(logo || null)
    setWebsiteValue(website || '')
    setFacebookValue(facebook || '')
    setInstagramValue(instagram || '')
    setTiktokValue(tiktok || '')
  }, [
    name,
    address,
    city,
    description,
    portfolio,
    slug,
    postalCode,
    country,
    email,
    phone,
    taxId,
    logo,
    website,
    facebook,
    instagram,
    tiktok,
  ])

  const [isNameEdited, setIsNameEdited] = useState(false)
  const [isAddressEdited, setIsAddressEdited] = useState(false)
  const [isCityEdited, setIsCityEdited] = useState(false)
  const [isPostalCodeEdited, setIsPostalCodeEdited] = useState(false)
  const [isCountryEdited, setIsCountryEdited] = useState(false)
  const [isEmailEdited, setIsEmailEdited] = useState(false)
  const [isPhoneEdited, setIsPhoneEdited] = useState(false)
  const [isSlugEdited, setIsSlugEdited] = useState(false)
  const [isDescriptionEdited, setIsDescriptionEdited] = useState(false)
  const [isTaxEdited, setIsTaxEdited] = useState(false)

  const [isWebsiteEdited, setIsWebsiteEdited] = useState(false)
  const [isFacebookEdited, setIsFacebookEdited] = useState(false)
  const [isInstagramEdited, setIsInstagramEdited] = useState(false)
  const [isTiktokEdited, setIsTiktokEdited] = useState(false)

  const [nameError, setNameError] = useState('')
  const [addressError, setAddressError] = useState('')
  const [cityError, setCityError] = useState('')
  const [countryError, setCountryError] = useState('')
  const [postalCodeError, setPostalCodeError] = useState('')
  const [emailError, setEmailError] = useState('')
  const [phoneError, setPhoneError] = useState('')
  const [websiteError, setWebsiteError] = useState('')
  const [instagramError, setInstagramError] = useState('')
  const [tiktokError, setTiktokError] = useState('')
  const [facebookError, setFacebookError] = useState('')
  const [slugError, setSlugError] = useState('')

  const uploadedFilesWithIds = useUploadFilesStore(
    (state) => state.selectedFiles,
  )

  const uploadedFiles = useMemo(() => {
    return uploadedFilesWithIds
      .filter((file) => !!file.id)
      .map((file) => file.id)
  }, [uploadedFilesWithIds.map((file) => file.id).join(',')])

  const clearUploadedFiles = useUploadFilesStore((state) => state.clearStore)
  const addFiles = useUploadFilesStore((state) => state.addFiles)

  useEffect(() => {
    console.log('portfolio')
    if (portfolio && portfolio.length > 0) {
      const filesWithIds: SelectedFileState[] = portfolio.map((file) => ({
        name: file.fileName || 'example.jpg',
        uri: file.filePath,
        id: file.id || '',
      }))
      addFiles(filesWithIds)
    }
    return () => {
      clearUploadedFiles()
    }
  }, [portfolio])

  const validatePostalCode = (code: string) => {
    const postalCodeRegex = /^[0-9]{5}(?:-[0-9]{4})?$/
    return postalCodeRegex.test(code)
  }

  const handlePostalCodeChange = (code: string) => {
    setPostalCodeValue(code)
    if (!validatePostalCode(code)) {
      setPostalCodeError(t('Register.errors.postalCode'))
    } else {
      setPostalCodeError('')
    }
  }

  const validateSlug = (slug: string) => {
    const slugRegex = /^[a-zA-Z0-9-]{3,}$/
    return slugRegex.test(slug)
  }

  const handleSlugChange = useCallback((slug: string) => {
    setSlugValue(slug)
    if (!validateSlug(slug)) {
      setSlugError(t('Register.AccountType.CompanyOwner.slugError'))
    } else {
      setSlugError('')
    }
  }, [])

  const isFocused = useSharedValue(false)

  const animatedStyle = useAnimatedStyle(() => {
    return {
      minHeight: withTiming(isFocused.value ? 100 : 40, { duration: 300 }),
    }
  })

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }

  const makeClipboard = () => {
    Clipboard.setString(`${Config.FRONTEND_URL}/view/${slug}` || '')
    Toast.show({
      type: 'success',
      text1: t('DrawerMenu.copiedInfo'),
      position: 'bottom',
    })
  }

  const handleEmailChange = (email: string) => {
    setEmailValue(email)
    if (!validateEmail(email)) {
      setEmailError(t('Register.errors.email'))
    } else {
      setEmailError('')
    }
  }

  const closeEditingAllFields = () => {
    if (
      nameError ||
      addressError ||
      cityError ||
      countryError ||
      postalCodeError ||
      emailError ||
      phoneError ||
      websiteError ||
      instagramError ||
      tiktokError ||
      facebookError ||
      slugError
    ) {
      return
    }
    setIsNameEdited(false)
    setIsAddressEdited(false)
    setIsCityEdited(false)
    setIsPostalCodeEdited(false)
    setIsCountryEdited(false)
    setIsEmailEdited(false)
    setIsPhoneEdited(false)
    setIsTaxEdited(false)
    setIsWebsiteEdited(false)
    setIsFacebookEdited(false)
    setIsInstagramEdited(false)
    setIsTiktokEdited(false)
    setIsDescriptionEdited(false)
    setIsSlugEdited(false)
  }

  const handleUpdateCompany = () => {
    if (
      nameError ||
      addressError ||
      cityError ||
      countryError ||
      postalCodeError ||
      emailError ||
      phoneError ||
      websiteError ||
      instagramError ||
      tiktokError ||
      facebookError ||
      slugError
    ) {
      return
    }
    updateCompanyMutation({
      variables: {
        name: nameValue,
        address: addressValue,
        country: countryValue,
        taxId: taxValue,
        slug: slugValue,
        description: descriptionValue,
        city: cityValue,
        postalCode: postalCodeValue,
        cityOperate: cityOperate,
        phone: phoneValue,
        email: emailValue,
        website: websiteValue,
        facebook: facebookValue,
        instagram: instagramValue,
        tiktok: tiktokValue,
        logoId,
        portfolio: uploadedFiles,
      },
    })
      .then(() => {
        Toast.show({
          type: 'success',
          text1: t('Settings.EditProfile.companySuccess'),
          position: 'bottom',
        })
        updateCompany({
          name: nameValue,
          address: addressValue,
          country: countryValue,
          taxId: taxValue,
          city: cityValue,
          slug: slugValue,
          postalCode: postalCodeValue,
          description: descriptionValue,
          portfolio: uploadedFilesWithIds.map((val) => ({
            id: val.id,
            filePath: val.uri,
            fileName: val.name,
          })),
          cityOperate: cityOperate,
          phone: phoneValue,
          email: emailValue,
          website: websiteValue,
          facebook: facebookValue,
          instagram: instagramValue,
          tiktok: tiktokValue,
          logo: logoRes,
        })
      })
      .catch((err) => {
        Toast.show({
          type: 'error',
          text1: t('Settings.EditProfile.companyError'),
          position: 'bottom',
        })
        console.error(err)
      })

    closeEditingAllFields()
  }

  // handleUpdateCompany

  return (
    <View>
      <View className="flex flex-row items-center justify-between px-2">
        <Text variant={TextVariantTypes.DEFAULT_16}>
          {t('Settings.EditProfile.companyDetails')}
        </Text>
        <View className="border-0.5 ml-5 h-0 flex-1 border-neutral" />
      </View>

      <View className="mx-2 rounded-2xl bg-white px-4  border border-neutral">
        <View className="flex flex-col justify-between p-4">
          <Text variant={TextVariantTypes.NEUTRAL_14}>
            {t('Settings.EditProfile.companyName')}
          </Text>
          {isNameEdited ? (
            <InputWithLabel
              inputLabel=""
              value={nameValue}
              handleValueChange={(val) => {
                setNameValue(val)
                if (!val.trim()) {
                  setNameError(t('Register.errors.empty'))
                } else {
                  setNameError('')
                }
              }}
              focusable
              autoFocus
              errorMessage={nameError}
              showErrorMessage={!!nameError}
              returnKeyType="done"
              autoComplete="name"
            />
          ) : (
            <Pressable
              className="w-full flex-row items-center justify-between"
              onPress={() => {
                closeEditingAllFields()
                setIsNameEdited(true)
              }}
            >
              <Text className="w-5/6">{name}</Text>
              <EditProfileIcon width={30} fill="#AEAEAE" className="-mr-2" />
            </Pressable>
          )}
        </View>

        <Divider />
        <View className="flex flex-col justify-between p-4">
          <Text variant={TextVariantTypes.NEUTRAL_14}>
            {t('Settings.EditProfile.description')}
          </Text>
          {isDescriptionEdited ? (
            <Animated.View
              style={[
                animatedStyle,
                {
                  maxHeight: 150,
                  borderRadius: 20,
                  paddingLeft: 10,
                  backgroundColor: '#fff',
                  shadowColor: '#000',
                  shadowOpacity: 0.1,
                  shadowRadius: 10,
                  marginBottom: 16,
                },
              ]}
            >
              <TextInput
                style={{
                  fontSize: 16,
                  paddingVertical: 8,
                  backgroundColor: 'transparent',
                  width: '100%',
                }}
                value={descriptionValue}
                onChangeText={(val) => setDescriptionValue(val)}
                placeholder={t('Overview.PostUpdate.descriptionPlaceholder')}
                placeholderTextColor="#aeaeae"
                multiline
                
                onFocus={() => (isFocused.value = true)}
                onBlur={() => (isFocused.value = false)}
                returnKeyType="done"
                blurOnSubmit
                onSubmitEditing={() => {
                  Keyboard.dismiss()
                  closeEditingAllFields()
                }}
              />
              <View
                style={{
                  position: 'absolute',
                  top: -1,
                  left: 0,
                  right: 10,
                  width: '102%',
                  height: '102%',
                  borderTopWidth: 5,
                  borderLeftWidth: 5,
                  borderTopColor: '#00000010',
                  borderLeftColor: '#00000010',
                  borderRightColor: '#00000010',
                  borderBottomColor: '#00000010',
                  borderRadius: 20,
                }}
                pointerEvents="none"
              />
            </Animated.View>
          ) : (
            <Pressable
              className="w-full flex-row items-center justify-between"
              onPress={() => {
                closeEditingAllFields()
                setIsDescriptionEdited(true)
              }}
            >
              <Text className="w-5/6">{descriptionValue}</Text>
              <EditProfileIcon width={30} fill="#AEAEAE" className="-mr-2" />
            </Pressable>
          )}
        </View>

        <Divider />

        <View className="flex flex-col justify-between p-4">
          <Text variant={TextVariantTypes.NEUTRAL_14}>
            {t('Settings.EditProfile.address')}
          </Text>
          {isAddressEdited ? (
            <InputWithLabel
              inputLabel=""
              value={addressValue}
              handleValueChange={(val) => {
                setAddressValue(val)
                if (!val.trim()) {
                  setAddressError(t('Register.errors.empty'))
                } else {
                  setAddressError('')
                }
              }}
              focusable
              autoFocus
              returnKeyType="done"
              errorMessage={addressError}
              showErrorMessage={!!addressError}
              onSubmitEditing={closeEditingAllFields}
              autoComplete="address-line1"
            />
          ) : (
            <Pressable
              className="w-full flex-row items-center justify-between"
              onPress={() => {
                closeEditingAllFields()
                setIsAddressEdited(true)
              }}
            >
              <Text className="w-5/6">{address}</Text>
              <EditProfileIcon width={30} fill="#AEAEAE" className="-mr-2" />
            </Pressable>
          )}
        </View>

        <Divider />

        <View className="flex flex-col justify-between p-4">
          <Text variant={TextVariantTypes.NEUTRAL_14}>
            {t('Settings.EditProfile.city')}
          </Text>
          {isCityEdited ? (
            <InputWithLabel
              inputLabel=""
              value={cityValue}
              handleValueChange={(val) => {
                setCityValue(val)
                if (!val.trim()) {
                  setCityError(t('Register.errors.empty'))
                } else {
                  setCityError('')
                }
              }}
              focusable
              autoFocus
              returnKeyType="done"
              errorMessage={cityError}
              showErrorMessage={!!cityError}
              onSubmitEditing={closeEditingAllFields}
            />
          ) : (
            <Pressable
              className="w-full flex-row items-center justify-between"
              onPress={() => {
                closeEditingAllFields()
                setIsCityEdited(true)
              }}
            >
              <Text className="w-5/6">{country}</Text>
              <EditProfileIcon width={30} fill="#AEAEAE" className="-mr-2" />
            </Pressable>
          )}
        </View>

        <Divider />

        <View className="flex flex-col justify-between p-4">
          <Text variant={TextVariantTypes.NEUTRAL_14}>
            {t('Settings.EditProfile.postalCode')}
          </Text>
          {isPostalCodeEdited ? (
            <InputWithLabel
              inputLabel=""
              value={postalCodeValue}
              handleValueChange={handlePostalCodeChange}
              required
              focusable
              autoFocus
              returnKeyType="done"
              onSubmitEditing={closeEditingAllFields}
              errorMessage={postalCodeError}
              showErrorMessage={!!postalCodeError}
              autoComplete="postal-code"
            />
          ) : (
            <Pressable
              className="w-full flex-row items-center justify-between"
              onPress={() => {
                closeEditingAllFields()
                setIsPostalCodeEdited(true)
              }}
            >
              <Text className="w-5/6">{postalCodeValue}</Text>
              <EditProfileIcon width={30} fill="#AEAEAE" className="-mr-2" />
            </Pressable>
          )}
        </View>

        <Divider />

        <View className="flex flex-col justify-between p-4">
          <Text variant={TextVariantTypes.NEUTRAL_14}>
            {t('Settings.EditProfile.country')}
          </Text>
          {isCountryEdited ? (
            <InputWithLabel
              inputLabel=""
              value={countryValue}
              handleValueChange={(val) => {
                setCountryValue(val)
                if (!val.trim()) {
                  setCountryError(t('Register.errors.empty'))
                } else {
                  setCountryError('')
                }
              }}
              focusable
              autoFocus
              returnKeyType="done"
              errorMessage={countryError}
              showErrorMessage={!!countryError}
              onSubmitEditing={closeEditingAllFields}
            />
          ) : (
            <Pressable
              className="w-full flex-row items-center justify-between"
              onPress={() => {
                closeEditingAllFields()
                setIsCountryEdited(true)
              }}
            >
              <Text className="w-5/6">{country}</Text>
              <EditProfileIcon width={30} fill="#AEAEAE" className="-mr-2" />
            </Pressable>
          )}
        </View>

        <Divider />

        <View className="flex flex-col justify-between p-4">
          <Text variant={TextVariantTypes.NEUTRAL_14}>
            {t('Settings.EditProfile.emailCompany')}
          </Text>
          {isEmailEdited ? (
            <InputWithLabel
              inputLabel=""
              value={emailValue}
              handleValueChange={handleEmailChange}
              focusable
              autoFocus
              returnKeyType="done"
              onSubmitEditing={closeEditingAllFields}
              keyboardType="email-address"
              errorMessage={emailError}
              showErrorMessage={!!emailError}
              autoComplete="email"
            />
          ) : (
            <Pressable
              className="w-full flex-row items-center justify-between"
              onPress={() => {
                closeEditingAllFields()
                setIsEmailEdited(true)
              }}
            >
              <Text className="w-5/6">{email}</Text>
              <EditProfileIcon width={30} fill="#AEAEAE" className="-mr-2" />
            </Pressable>
          )}
        </View>

        <Divider />

        <View className="flex flex-col justify-between p-4">
          <Text variant={TextVariantTypes.NEUTRAL_14}>
            {t('Settings.EditProfile.phone')}
          </Text>
          {isPhoneEdited ? (
            <InputWithLabel
              inputLabel=""
              value={phoneValue}
              handleValueChange={(val) => {
                setPhoneValue(val)
                if (!/^[0-9]{10,15}$/.test(val)) {
                  setPhoneError(t('Register.errors.phone'))
                } else {
                  setPhoneError('')
                }
              }}
              keyboardType="phone-pad"
              focusable
              autoFocus
              returnKeyType="done"
              onSubmitEditing={closeEditingAllFields}
              errorMessage={phoneError}
              showErrorMessage={!!phoneError}
              autoComplete="tel"
            />
          ) : (
            <Pressable
              className="w-full flex-row items-center justify-between"
              onPress={() => {
                closeEditingAllFields()
                setIsPhoneEdited(true)
              }}
            >
              <Text className="w-5/6">{phone}</Text>
              <EditProfileIcon width={30} fill="#AEAEAE" className="-mr-2" />
            </Pressable>
          )}
        </View>

        <Divider />

        <View className="flex flex-col justify-between p-4">
          <Text variant={TextVariantTypes.NEUTRAL_14}>
            {t('Settings.EditProfile.tax')}
          </Text>
          {isTaxEdited ? (
            <InputWithLabel
              inputLabel=""
              value={taxValue}
              handleValueChange={setTaxValue}
              focusable
              autoFocus
              returnKeyType="done"
              onSubmitEditing={closeEditingAllFields}
            />
          ) : (
            <Pressable
              className="w-full flex-row items-center justify-between"
              onPress={() => {
                closeEditingAllFields()
                setIsTaxEdited(true)
              }}
            >
              <Text className="w-5/6">{taxId}</Text>
              <EditProfileIcon width={30} fill="#AEAEAE" className="-mr-2" />
            </Pressable>
          )}
        </View>
      </View>

      <View className="flex flex-row items-center justify-between px-2 pt-4">
        <Text variant={TextVariantTypes.DEFAULT_16}>
          {t('Settings.EditProfile.slug')}
        </Text>
        <View className="border-0.5 ml-5 h-0 flex-1 border-neutral" />
      </View>
      <Pressable
        onPress={makeClipboard}
        className="flex w-max flex-row items-center justify-center rounded border border-dashed  border-mainAccent p-1 m-2"
      >
        <Text
          variant={TextVariantTypes.DEFAULT_12}
          className="!text-mainAccent"
        >
          {`${Config.FRONTEND_URL}/view/${slug}`}
        </Text>
        <CopyIcon width={16} height={16} />
      </Pressable>
      <View className="mx-2 rounded-2xl bg-white  border border-neutral">
        <View className="flex flex-col justify-between p-4">
          {isSlugEdited ? (
            <InputWithLabel
              inputLabel=""
              value={slugValue}
              handleValueChange={handleSlugChange}
              focusable
              autoFocus
              returnKeyType="done"
              onSubmitEditing={closeEditingAllFields}
              errorMessage={slugError}
              showErrorMessage={!!slugError}
              autoComplete="email"
            />
          ) : (
            <Pressable
              className="w-full flex-row items-center justify-between"
              onPress={() => {
                closeEditingAllFields()
                setIsSlugEdited(true)
              }}
            >
              <Text className="w-5/6">{`${Config.FRONTEND_URL}/view/${slug}`}</Text>
              <EditProfileIcon width={30} fill="#AEAEAE" className="-mr-2" />
            </Pressable>
          )}
        </View>
      </View>

      <CitiesOperate />

      <View className="flex px-2">
        <View className="flex flex-row items-center justify-between py-4">
          <Text variant={TextVariantTypes.DEFAULT_16}>
            {t('Register.AccountType.CompanyOwner.logo')}
          </Text>
          <View className="border-0.5 ml-5 h-0 flex-1 border-neutral" />
        </View>
        <ImagePicker
          logoId={logoId}
          imagePreview={logo?.filePreview}
          setLogoId={setLogoId}
          setLogoRes={setLogoRes}
          showLabel={false}
        />
      </View>

      <View className="flex flex-row items-center justify-between px-2 mt-4">
        <Text variant={TextVariantTypes.DEFAULT_16}>
          {t('Settings.EditProfile.companySocialsDetails')}
        </Text>
        <View className="border-0.5 ml-5 h-0 flex-1 border-neutral" />
      </View>

      <View className="mx-2 rounded-[8px] bg-white px-4  border border-neutral">
        <View className="flex flex-col justify-between p-4">
          <Text variant={TextVariantTypes.NEUTRAL_14}>
            {t('Settings.EditProfile.website')}
          </Text>
          {isWebsiteEdited ? (
            <InputWithLabel
              inputLabel=""
              value={websiteValue}
              handleValueChange={(val) => {
                setWebsiteValue(val)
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
              focusable
              autoFocus
              returnKeyType="done"
              onSubmitEditing={closeEditingAllFields}
              keyboardType="url"
              errorMessage={websiteError}
              showErrorMessage={!!websiteError}
            />
          ) : (
            <Pressable
              className="w-full flex-row items-center justify-between"
              onPress={() => {
                closeEditingAllFields()
                setIsWebsiteEdited(true)
              }}
            >
              <Text className="w-5/6">{website}</Text>
              <EditProfileIcon width={30} fill="#AEAEAE" className="-mr-2" />
            </Pressable>
          )}
        </View>

        <Divider />
        <View className="flex flex-col justify-between p-4">
          <Text variant={TextVariantTypes.NEUTRAL_14}>
            {t('Settings.EditProfile.facebook')}
          </Text>
          {isFacebookEdited ? (
            <InputWithLabel
              inputLabel=""
              value={facebookValue}
              handleValueChange={(val) => {
                setFacebookValue(val)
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
              focusable
              autoFocus
              returnKeyType="done"
              onSubmitEditing={closeEditingAllFields}
              keyboardType="url"
              errorMessage={facebookError}
              showErrorMessage={!!facebookError}
            />
          ) : (
            <Pressable
              className="w-full flex-row items-center justify-between"
              onPress={() => {
                closeEditingAllFields()
                setIsFacebookEdited(true)
              }}
            >
              <Text className="w-5/6">{facebook}</Text>
              <EditProfileIcon width={30} fill="#AEAEAE" className="-mr-2" />
            </Pressable>
          )}
        </View>

        <Divider />
        <View className="flex flex-col justify-between p-4">
          <Text variant={TextVariantTypes.NEUTRAL_14}>
            {t('Settings.EditProfile.instagram')}
          </Text>
          {isInstagramEdited ? (
            <InputWithLabel
              inputLabel=""
              value={instagramValue}
              handleValueChange={(val) => {
                setInstagramValue(val)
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
              focusable
              autoFocus
              returnKeyType="done"
              onSubmitEditing={closeEditingAllFields}
              keyboardType="url"
              errorMessage={instagramError}
              showErrorMessage={!!instagramError}
            />
          ) : (
            <Pressable
              className="w-full flex-row items-center justify-between"
              onPress={() => {
                closeEditingAllFields()
                setIsInstagramEdited(true)
              }}
            >
              <Text className="w-5/6">{instagram}</Text>
              <EditProfileIcon width={30} fill="#AEAEAE" className="-mr-2" />
            </Pressable>
          )}
        </View>

        <Divider />
        <View className="flex flex-col justify-between p-4">
          <Text variant={TextVariantTypes.NEUTRAL_14}>
            {t('Settings.EditProfile.tiktok')}
          </Text>
          {isTiktokEdited ? (
            <InputWithLabel
              inputLabel=""
              value={tiktokValue}
              handleValueChange={(val) => {
                setTiktokValue(val)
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
              focusable
              autoFocus
              returnKeyType="done"
              onSubmitEditing={closeEditingAllFields}
              keyboardType="url"
              errorMessage={tiktokError}
              showErrorMessage={!!tiktokError}
            />
          ) : (
            <Pressable
              className="w-full flex-row items-center justify-between"
              onPress={() => {
                closeEditingAllFields()
                setIsTiktokEdited(true)
              }}
            >
              <Text className="w-5/6">{tiktok}</Text>
              <EditProfileIcon width={30} fill="#AEAEAE" className="-mr-2" />
            </Pressable>
          )}
        </View>
        <Divider />
      </View>

      <View className="flex px-2">
        <View className="flex flex-row items-center justify-between py-3">
          <Text variant={TextVariantTypes.DEFAULT_16}>
            {t('Settings.EditProfile.portfolio')}
          </Text>
          <View className="border-0.5 ml-5 h-0 flex-1 border-neutral" />
        </View>
        <FilePicker setIsOpen={() => {}} onlyImages selectionImageLimit={6} />
        <View className="h-[200px]" />
      </View>
    </View>
  )
})

export default CompanyDetails
