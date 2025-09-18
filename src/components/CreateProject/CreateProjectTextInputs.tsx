import React, { useRef } from 'react'
import InputWithLabel from '@components/shared/InputWithLabel'
import { useTranslation } from 'react-i18next'
import { TextInput } from 'react-native'

interface CreateProjectTextInputsProps {
  name: string
  setName: (value: string) => void
  address: string
  setAddress: (value: string) => void
  city: string
  setCity: (value: string) => void
}

const CreateProjectTextInputs = ({
  name,
  setName,
  address,
  setAddress,
  city,
  setCity,
}: CreateProjectTextInputsProps) => {
  const { t } = useTranslation()

  const addressRef = useRef<TextInput>(null)
  const cityRef = useRef<TextInput>(null)

  return (
    <>
      <InputWithLabel
        inputLabel={t('CreateProject.name')}
        value={name}
        handleValueChange={setName}
        returnKeyType="next"
        onSubmitEditing={() => addressRef.current?.focus()}
      />
      <InputWithLabel
        inputLabel={t('CreateProject.address')}
        value={address}
        handleValueChange={setAddress}
        ref={addressRef}
        returnKeyType="next"
        onSubmitEditing={() => cityRef.current?.focus()}
      />
      <InputWithLabel
        inputLabel={t('CreateProject.city')}
        value={city}
        handleValueChange={setCity}
        ref={cityRef}
        returnKeyType="done"
      />
    </>
  )
}

export default CreateProjectTextInputs
