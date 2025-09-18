import React from 'react'
import { Text, TextProps } from 'react-native'
import { TextVariant, TextVariantTypes } from '@constants/textVariants'

interface MainTextProps extends TextProps {
  variant?: TextVariantTypes
}

const CustomText = ({
  className,
  variant,
  style,
  children,
  ...props
}: MainTextProps) => {
  return (
    <Text
      className={`font-sans ${TextVariant[variant || TextVariantTypes.DEFAULT_17]} ${className}`}
      style={[style, { pointerEvents: 'none' }]}
      {...props}
    >
      {children}
    </Text>
  )
}

export default CustomText
