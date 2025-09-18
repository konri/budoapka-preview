import React from 'react'
import { ScrollView, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useTranslation } from 'react-i18next'
import MemberContent from '@components/MemberContent/MemberContent'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'

const Members = () => {
  const { t } = useTranslation()

  return (
    <ScrollView className="flex-1 px-2">
      <MemberContent />
    </ScrollView>
  )
}

export default Members
