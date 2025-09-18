import React, { useEffect, useState } from 'react'
import { Image, View } from 'react-native'
import { GetUserByIdQueryResponse } from '@/apollo/queries/members.schema'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import { useTranslation } from 'react-i18next'
import Divider from '@components/shared/Divider'
import { Spinner } from '@ui-kitten/components'
import { UserRole } from '@config/model/userRole'

interface UserDetailsProps {
  res?: GetUserByIdQueryResponse
  loading: boolean
  role: UserRole
}

interface UserDetailDataProps {
  label: string
  value?: string
}

const UserDetailData = ({ label, value }: UserDetailDataProps) => {
  return (
    <View>
      <Text variant={TextVariantTypes.NEUTRAL_14}>{label}</Text>
      <Text variant={TextVariantTypes.DEFAULT_16}>{value || ''}</Text>
    </View>
  )
}

const UserDetails = ({ res, loading, role: modalRole }: UserDetailsProps) => {
  const { t } = useTranslation()

  const [isImageLoading, setIsImageLoading] = useState(false)

  useEffect(() => {
    if (loading) {
      setIsImageLoading(true)
    }
  }, [loading])

  const { picture, name, email, role } = res?.getUserById || {}

  return (
    <View className="my-5">
      {loading && <View className="w-full h-full justify-center items-center"><Spinner status={'warning'} /></View>}
      {name && email && role === modalRole && (
        <>
          <View className="flex-row items-center mb-2">
            <Text variant={TextVariantTypes.DEFAULT_18}>
              {t('Members.profileDetails')}
            </Text>
            <Divider className="flex-1 ml-5" />
          </View>
          <View className="flex-row items-center justify-between mb-2">
            <UserDetailData label={t('Members.name')} value={name} />

            <Image
              width={40}
              height={40}
              source={{
                uri: picture,
              }}
              onLoad={() => setIsImageLoading(false)}
            />
            {isImageLoading && <Spinner status={'warning'} />}
          </View>
          <UserDetailData label={t('Members.email')} value={email} />
        </>
      )}
    </View>
  )
}

export default UserDetails
