import { Keyboard, Pressable, TextInput, View } from 'react-native'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import Divider from '@components/shared/Divider'
import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from 'react-i18next'
import { useUserStore } from '@store/user'
import { useMutation } from '@apollo/client'
import { useDebounce } from '@/services/useDebounce'
import EditIcon from '@assets/icons/settings/edit.svg'
import { areDatesTheSame } from '@/services/compareDates'
import { UPDATE_PROFILE } from '@/apollo/queries/profile.schema'
import EditProfileIcon from '@assets/icons/settings/edit.svg'
import InputWithLabel from '@components/shared/InputWithLabel'

const PersonalData = () => {
  const { t } = useTranslation()
  const updateUserData = useUserStore((state) => state.updateUserData)
  const initialRender = useRef(true)
  const [updateProfile] = useMutation(UPDATE_PROFILE)

  const name = useUserStore((state) => state.name)
  const email = useUserStore((state) => state.email)
  const phone = useUserStore((state) => state.phone)
  const birthDate = useUserStore((state) => state.birthDate)

  const [isNameEdited, setIsNameEdited] = useState(false)
  const [isPhoneEdited, setIsPhoneEdited] = useState(false)
  const [isBirthDateEdited, setIsBirthDateEdited] = useState(false)

  const [nameValue, setNameValue] = useState(name || '')
  const [phoneValue, setPhoneValue] = useState(phone || '')
  const [birthDateValue, setBirthDateValue] = useState<Date | undefined>(
      birthDate ? new Date(birthDate) : undefined,
  )
  const [phoneError, setPhoneError] = useState('')
  const [nameError, setNameError] = useState('')

  useEffect(() => {
    setNameValue(name || '')
    setPhoneValue(phone || '')
  }, [name, phone]);

  const shouldShowDate =
      (birthDate && !areDatesTheSame(birthDateValue, new Date())) ||
      isBirthDateEdited

  const closeEditingAllFields = () => {
    if (!phoneError && !nameError) {
      setIsNameEdited(false)
      setIsPhoneEdited(false)
      setIsBirthDateEdited(false)
    }
  }

  useEffect(() => {
    const keyboardDidHideListener = Keyboard.addListener(
        'keyboardDidHide',
        () => {
          closeEditingAllFields()
        },
    )

    return () => {
      keyboardDidHideListener.remove()
    }
  }, [])

  const handleUpdateProfile = () => {
    if (initialRender.current) {
      initialRender.current = false
      return
    }
    if (phoneError || nameError) {
      return
    }
    updateProfile({
      variables: {
        name: nameValue,
        phone: phoneValue,
        birthDate: birthDateValue,
      },
    }).catch((error) => {
      console.error(error)
    })

    updateUserData({
      name: nameValue,
      phone: phoneValue,
      birthDate: birthDateValue,
    })
    closeEditingAllFields()
  }

  const debouncedUpdateProfile = useDebounce(handleUpdateProfile, 1000)


  useEffect(() => {
    debouncedUpdateProfile()
  }, [nameValue, birthDateValue, phoneValue])

  return (
      <>
        <View className="flex flex-row justify-between items-center px-2 pb-7">
          <Text variant={TextVariantTypes.DEFAULT_16}>
            {t('Settings.EditProfile.personalData')}
          </Text>
          <View className="flex-1 ml-5 border-0.5 h-0 border-neutral" />
        </View>

        <View className="bg-white mx-2 px-4 rounded-[8px] border border-neutral ">
          <View className="flex flex-col justify-between p-4">
            <Text variant={TextVariantTypes.NEUTRAL_14}>
              {t('Settings.EditProfile.fullName')}
            </Text>
            {isNameEdited ? (
                <InputWithLabel
                    inputLabel=""
                    value={nameValue}
                    handleValueChange={(val) => {
                      setNameValue(val)
                      if (val.trim().length < 3) {
                        setNameError(t('Register.errors.name'))
                      } else {
                        setNameError('')
                      }
                    }}
                    errorMessage={nameError}
                    showErrorMessage={!!nameError}
                    focusable
                    autoFocus
                    autoComplete="name"
                />
            ) : (
                <Pressable
                    className="w-full flex-row justify-between items-center"
                    onPress={() => {
                      closeEditingAllFields()
                      setIsNameEdited(true)
                    }}
                >
                  <Text className="w-5/6">{nameValue}</Text>
                  <EditProfileIcon width={30} fill="#AEAEAE" className="-mr-2" />
                </Pressable>
            )}
          </View>

          <Divider />

          <View className="flex flex-col justify-between p-4">
            <Text variant={TextVariantTypes.NEUTRAL_14}>
              {t('Settings.EditProfile.email')}
            </Text>

            <Text>{email}</Text>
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
                    errorMessage={phoneError}
                    showErrorMessage={!!phoneError}
                    focusable
                    autoFocus
                    autoComplete="tel"
                />
            ) : (
                <Pressable
                    className="w-full flex-row justify-between items-center"
                    onPress={() => {
                      closeEditingAllFields()
                      setIsPhoneEdited(true)
                    }}
                >
                  <Text className="w-5/6">{phoneValue}</Text>
                  <EditProfileIcon width={30} fill="#AEAEAE" className="-mr-2" />
                </Pressable>
            )}
          </View>

        </View>
      </>
  )
}

export default PersonalData
