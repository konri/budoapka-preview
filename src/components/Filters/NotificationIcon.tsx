import { Pressable, View } from 'react-native'
import React from 'react'
import RingNotificationIcon from '@assets/icons/ring.svg'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
interface NotificationIconPress {
  amount: number | undefined
  open: () => void
}
const NotificationIcon = ({ amount, open }: NotificationIconPress) => {
  return (
    <Pressable
      className="rounded-[8px] bg-mainAccent w-32px h-32px p-4 items-center justify-center mr-4"
      onPress={open}
    >
      {amount != undefined && (
        <View className="absolute -right-3 -top-3 w-24px rounded-[8px] h-24px bg-red justify-center items-center">
          <Text variant={TextVariantTypes.WHITE_14}>{amount}</Text>
        </View>
      )}
      <RingNotificationIcon width={18} height={18} fill="#343434" />
    </Pressable>
  )
}
export default NotificationIcon
