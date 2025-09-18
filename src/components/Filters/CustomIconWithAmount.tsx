import FilterAssetIcon from '@assets/icons/filter.svg'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import React, { FunctionComponent, SVGProps } from 'react'
import { Pressable, View } from 'react-native'

interface FilterIconProps {
  amount?: number
  open: () => void
  label?: string
  icon?: FunctionComponent<SVGProps<SVGSVGElement>>
}

const CustomIconWithAmount: FunctionComponent<FilterIconProps> = ({
  amount,
  label,
  open,
  icon: Icon = FilterAssetIcon,
}) => {
  return (
    <Pressable
      className={`${
        label ? 'h-[40px] rounded-lg px-2' : 'h-[40px] w-10 justify-center rounded-lg'
      } flex flex-row items-center border border-gray-300 bg-white`}
      onPress={open}>
      {amount !== undefined && (
        <View className="absolute -right-2 -top-2 h-6 w-6 items-center justify-center rounded-full bg-mainAccent">
          <Text variant={TextVariantTypes.WHITE_14}>{amount}</Text>
        </View>
      )}
      {label && (
        <Text variant={TextVariantTypes.NEUTRAL_14} className="mr-2">
          {label}
        </Text>
      )}
      <Icon width={14} height={14} fill="#ccc" />
    </Pressable>
  )
}

export default CustomIconWithAmount
