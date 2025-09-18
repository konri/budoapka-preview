import React from 'react'
import { Text, TextProps } from 'react-native'
import { TitleVariant, TitleVariantTypes } from '@constants/titleVariants'

interface TitleProps extends TextProps {
  variant?: TitleVariantTypes
  size?: string
}

const Title = ({ variant, children, style, size, ...props }: TitleProps) => {
  const textSize = size
    ? size
    : props.numberOfLines === 1
      ? 'text-header1Line'
      : 'text-header2Line'

  return (
    <Text
      {...props}
      className={`font-header  ${textSize} ${TitleVariant[variant || TitleVariantTypes.DEFAULT]}`}
      style={[style, { lineHeight: props.numberOfLines && props.numberOfLines > 1 ? 80 : null }]}
    >
      {children}
    </Text>
  )
}

export default Title
