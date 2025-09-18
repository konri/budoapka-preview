import React, { useMemo } from 'react'
import { accountTypeIds } from '@constants/accountType'
import Colors from '@constants/colors'
import Animated, {
  interpolate,
  SharedValue,
  useAnimatedStyle,
} from 'react-native-reanimated'
import { Dimensions, View } from 'react-native'
import Title from '@components/shared/Title'
import { TitleVariantTypes } from '@constants/titleVariants'
import { useTranslation } from 'react-i18next'

interface AccountTypeNameProps {
  progress: SharedValue<number>
  visibleItemId: string
}

const { width } = Dimensions.get('window')


const AccountTypeName = ({ progress, visibleItemId }: AccountTypeNameProps) => {
  const { height } = Dimensions.get('window')
  const isSmallDevice = width <= 375
  const { t } = useTranslation()

  const isCO = visibleItemId === accountTypeIds[1]
  const titleVariant = isCO
    ? TitleVariantTypes.MAIN_ACCENT
    : TitleVariantTypes.DEFAULT

  const fontSize = useMemo(() => {
    if (height > 1000) {
      return 100
    }
    if (height < 700) {
      return 50
    }
    return 72
  }, [])

  const accountTypeHeaderStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      progress.value,
      [0, 20, 30, 50, 70, 80, 100],
      [1, 0, 0, 1, 0, 0, 1],
    ),
  }))

  return (
    <View
      className="justify-center content-center"
    >
      <Animated.Text
        style={[
          {
            color: isCO ? Colors.mainAccent : Colors.mainFont,
          },
          accountTypeHeaderStyle,
        ]}
      >
        <Title variant={titleVariant} numberOfLines={2} size={'text-small50'}>
          {t(`Register.AccountType.${visibleItemId}`)}
        </Title>
      </Animated.Text>
    </View>
  )
}

export default AccountTypeName
