import { Image, Pressable } from 'react-native'
import { Spinner } from '@ui-kitten/components'
import React, { useEffect, useState } from 'react'
import { getCachedImage } from '@/services/cachedImage'

export interface MemberAvatarProps {
  picture: string
  small?: boolean
  medium?: boolean
  onClick?: () => void
}

const MemberAvatar: React.FC<MemberAvatarProps> = ({
  picture,
  small,
  medium,
  onClick,
}) => {
  const [previewPath, setPreviewPath] = useState<string>()

  useEffect(() => {
    if (picture) {
      getCachedImage(picture).then((cachedPath) => {
        setPreviewPath(cachedPath)
      })
    }
  }, [picture])
  return (
    <Pressable
      className={`${small ? 'w-16px h-16px' : 'w-40px h-40px'} justify-center items-center`}
      onPress={() => onClick && onClick()}
    >
      <Image
        style={{
          width: small ? 16 : medium ? 28 : 48,
          height: small ? 16 : medium ? 28 : 48,
          borderRadius: (small ? 16 : medium ? 28 : 48) / 2, // Ensures the image is circular
        }}
        className="rounded-[8px]"
        source={{
          uri: previewPath,
        }}
      />
      {!previewPath && <Spinner status={'warning'} />}
    </Pressable>
  )
}

export default MemberAvatar
