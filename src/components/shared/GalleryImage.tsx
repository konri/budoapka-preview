import { Image, Pressable, View } from 'react-native'
import { Spinner } from '@ui-kitten/components'
import React, { useState } from 'react'

export interface GalleryImage {
  picture: string
}

const GalleryImage: React.FC<GalleryImage> = ({ picture }) => {
  const [isImageLoading, setIsImageLoading] = useState(true)

  return (
    <View className="flex-1 justify-center items-center">
      <Image
        className="flex-1 w-full"
        source={{
          uri: picture,
        }}
        resizeMode="cover"
        onLoad={() => setIsImageLoading(false)}
      />
      {isImageLoading && <Spinner status={'warning'} />}
    </View>
  )
}

export default GalleryImage
