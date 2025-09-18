import React from 'react'
import { TextVariantTypes } from "@constants/textVariants";
import Text from "@components/shared/Text";

interface AccountTypeDescriptionProps {
  description: string
  textColor: {
    color: string
  }
}

const AccountTypeDescriptionDesktop = ({
  textColor,
  description,
}: AccountTypeDescriptionProps) => {

  return (
      <Text variant={TextVariantTypes.DEFAULT_14} style={textColor}>
        {description}
      </Text>
  )
}

export default AccountTypeDescriptionDesktop
