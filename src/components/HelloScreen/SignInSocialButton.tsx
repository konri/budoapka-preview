import { useCallback } from 'react'
import { Pressable, View } from 'react-native'
import FacebookIcon from '@assets/icons/facebookIcon.svg'
import AppleIcon from '@assets/icons/appleIcon.svg'
import GoogleIcon from '@assets/icons/googleIcon.svg'
import { SocialType } from '@constants/socialType'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@/constants/textVariants'

interface SignInSocialButtonProps {
  onPressHandler: () => void
  socialType: SocialType
}

const SignInSocialButton = ({
  onPressHandler,
  socialType,
}: SignInSocialButtonProps) => {
  const getSocialIcon = useCallback((socialType: SocialType) => {
    switch (socialType) {
      case SocialType.Apple:
        return <AppleIcon />
      case SocialType.Facebook:
        return <FacebookIcon />
      case SocialType.Google:
        return <GoogleIcon />
      default:
        return <></>
    }
  }, [])

  return (
    <Pressable
      className="flex-row items-center justify-center w-full h-40px bg-white rounded-[8px]"
      onPress={onPressHandler}
    >
      <View className="flex-1 flex flex-row items-center justify-center gap-x-2">
      {getSocialIcon(socialType)}
      <Text variant={TextVariantTypes.DEFAULT_16} numberOfLines={1}>
        {SocialType[socialType]}
      </Text>
      </View>
    </Pressable>
  )
}

export default SignInSocialButton
