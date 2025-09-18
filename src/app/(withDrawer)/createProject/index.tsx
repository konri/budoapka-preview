import React, { useCallback, useMemo, useState, useRef } from 'react'
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  View,
  TextInput,
} from 'react-native'
import DismissKeyboardView from '@components/shared/DismissKeyboardView'
import { useTranslation } from 'react-i18next'
import HeaderNav from '@components/shared/HeaderNav'
import Divider from '@components/shared/Divider'
import AddMembers from '@components/CreateProject/AddMembers'
import CreateProjectTextInputs from '@components/CreateProject/CreateProjectTextInputs'
import CreateProjectColorPicker from '@components/CreateProject/CreateProjectColorPicker'
import { useMutation } from '@apollo/client'
import { CREATE_PROJECT } from '@/apollo/queries/createProject.schema'
import { useLocalSearchParams, useRouter } from 'expo-router'
import Toast from 'react-native-toast-message'
import Colors from '@constants/colors'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import { Spinner } from '@ui-kitten/components'
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view'

const CreateProject = () => {
  const { t } = useTranslation()
  const router = useRouter()
  const { from } = useLocalSearchParams<{ from: string }>()

  const [name, setName] = useState('')
  const [address, setAddress] = useState('')
  const [city, setCity] = useState('')
  const [color, setColor] = useState('#f44336')
  const [cooperators, setCooperators] = useState<string[]>([])
  const [clients, setClients] = useState<string[]>([])
  const [otherCompanyOwners, setOtherCompanyOwners] = useState<string[]>([])

  const canAddProject = useMemo(
    () => name && address && city,
    [name, address, city],
  )

  const [createProject, { loading }] = useMutation(CREATE_PROJECT)

  const handleAddProject = useCallback(() => {
    createProject({
      variables: {
        name,
        address,
        city,
        color,
        cooperators,
        clients,
        otherCompanyOwners,
      },
    })
      .then(() => {
        setName('')
        setAddress('')
        setCity('')
        setCooperators([])
        setClients([])
        setOtherCompanyOwners([])
        setColor('#f44336')
        Toast.show({
          type: 'success',
          text1: t('CreateProject.success', { name }),
          position: 'bottom',
        })
        router.navigate({
          pathname: from ? `/${from}` : '/overview/',
          params: { refresh: Date.now() },
        })
      })
      .catch((reason) => {
        Toast.show({
          type: 'error',
          text1: t('CreateProject.error'),
          position: 'bottom',
        })
        console.error('no nie da sie stworzyc projektu', reason)
      })
  }, [name, address, city, color, cooperators, clients, otherCompanyOwners])

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ flex: 1 }}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 80 : 20}
    >
      <DismissKeyboardView>
        <SafeAreaView
          className="flex-1 flex-1 w-full"
          edges={['right', 'top', 'left', 'bottom']}
        >
          <KeyboardAwareScrollView extraHeight={-200} extraScrollHeight={-250}>
            <View className="flex-1 px-7">
              <HeaderNav
                label={t('CreateProject.createProject')}
                goBackCallback={() =>
                  router.navigate(from ? `/${from}` : '/overview/')
                }
              />

              <CreateProjectTextInputs
                name={name}
                setName={setName}
                address={address}
                setAddress={setAddress}
                city={city}
                setCity={setCity}
              />

              <Divider />

              {/*<CreateProjectColorPicker color={color} setColor={setColor} />*/}

              {/*<Divider />*/}

              <AddMembers
                cooperators={cooperators}
                setCooperators={setCooperators}
                clients={clients}
                setClients={setClients}
                otherCompanyOwners={otherCompanyOwners}
                setOtherCompanyOwners={setOtherCompanyOwners}
              />

              <View className="h-20" />
            </View>
          </KeyboardAwareScrollView>
          <View className="px-7">
            <Pressable
              className="bg-mainAccent h-40px items-center justify-center rounded-[8px]"
              disabled={!canAddProject}
              style={{
                backgroundColor: canAddProject
                  ? Colors.mainAccent
                  : Colors.inactive,
              }}
              onPress={handleAddProject}
            >
              {loading ? (
                <Spinner status="control" />
              ) : (
                <Text variant={TextVariantTypes.WHITE_17}>
                  {t('CreateProject.createProject')}
                </Text>
              )}
            </Pressable>
          </View>
        </SafeAreaView>
      </DismissKeyboardView>
    </KeyboardAvoidingView>
  )
}

export default CreateProject
