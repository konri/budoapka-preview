import { Pressable, SafeAreaView, View } from 'react-native'
import { useRouter } from 'expo-router'
import { useTranslation } from 'react-i18next'
import React, { useCallback, useState } from 'react'
import HeaderNav from '../../../../components/shared/HeaderNav'
import InputWithLabel from '../../../../components/shared/InputWithLabel'
import Colors from '../../../../constants/colors'
import Text from '../../../../components/shared/Text'
import { TextVariantTypes } from '../../../../constants/textVariants'
import { Spinner } from '@ui-kitten/components'
import { changePassword } from '../../../../services/user/changePassword'
import { useUserStore } from '../../../../store/user'
import Toast from 'react-native-toast-message'

const ChangePassword = () => {
  const router = useRouter()
  const { t } = useTranslation()

  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [newPassword2, setNewPassword2] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const email = useUserStore((state) => state.email)

  const canChangePassword = newPassword === newPassword2 && newPassword !== ''

  const handleChangePassword = () => {
    setIsLoading(true)
    changePassword(email, oldPassword, newPassword)
      .then(() => {
        setOldPassword('')
        setNewPassword('')
        setNewPassword2('')

        Toast.show({
          type: 'success',
          text1: t('Settings.ChangePassword.success'),
          position: 'bottom',
        })
      })
      .catch((err) => {
        const errorMessage =
          err.response.data.err.status === 401
            ? 'Settings.ChangePassword.wrongPassword'
            : 'Settings.ChangePassword.error'

        Toast.show({
          type: 'error',
          text1: t(errorMessage),
          position: 'bottom',
        })
      })
      .finally(() => {
        setIsLoading(false)
      })
  }

  return (
    <SafeAreaView>
      <View className="px-7">
        <HeaderNav
          label={t('Settings.changePassword')}
        />

        <InputWithLabel
          inputLabel={t('Settings.ChangePassword.oldPassword')}
          value={oldPassword}
          isPassword
          handleValueChange={setOldPassword}
        />
        <InputWithLabel
          inputLabel={t('Settings.ChangePassword.newPassword')}
          value={newPassword}
          isPassword
          handleValueChange={setNewPassword}
        />
        <InputWithLabel
          inputLabel={t('Settings.ChangePassword.newPassword2')}
          value={newPassword2}
          isPassword
          handleValueChange={setNewPassword2}
          showErrorMessage={newPassword !== newPassword2}
          errorMessage={t('Settings.ChangePassword.dontMatch')}
        />

        <Pressable
          className="bg-mainAccent rounded-[8px] h-40px justify-center items-center mt-4"
          disabled={!canChangePassword}
          style={{
            backgroundColor: canChangePassword
              ? Colors.mainAccent
              : Colors.inactive,
          }}
          onPress={() => handleChangePassword()}
        >
          <Text variant={TextVariantTypes.WHITE_17}>
            {isLoading ? (
              <Spinner status={'control'} />
            ) : (
              t('Settings.changePassword')
            )}
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  )
}

export default ChangePassword
