import { View } from 'react-native'
import { TextVariantTypes } from '@constants/textVariants'
import Text from '@components/shared/Text'

interface SectionDividerProps {
  title: string
}
export const SectionDivider = ({ title }: SectionDividerProps) => {
  return (
    <View className="w-full justify-center items-center">
      <View className="flex-row justify-center items-center bg-inactive rounded-[8px] px-8 py-2">
        <Text variant={TextVariantTypes.WHITE_17}>{title}</Text>
      </View>
    </View>
  )
}
