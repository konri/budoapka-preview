import AsyncStorage from '@react-native-async-storage/async-storage'
import * as FileSystem from 'expo-file-system'

const IMAGE_CACHED_PREFIX = 'image_cached'

interface ImageMetadata {
  savedAt: Date
  path: string
}

export const getCachedImage = async (imageUrl: string) => {
  const imageKey = `${IMAGE_CACHED_PREFIX}_${imageUrl}`
  try {
    const cachedImageMetadata = await AsyncStorage.getItem(imageKey)
    if (cachedImageMetadata) {
      const imageMetadata: ImageMetadata = JSON.parse(cachedImageMetadata)
      if (imageMetadata.path) {
        return imageMetadata.path
      }
      return imageUrl
    } else {
      if (imageUrl.includes('http')) {
        const fileUri = `${FileSystem.cacheDirectory}${imageKey}`
        const response = await FileSystem.downloadAsync(imageUrl, fileUri)
        if (response.status === 200) {
          const savedImageMetadata: ImageMetadata = {
            savedAt: new Date(),
            path: response.uri,
          }
          await AsyncStorage.setItem(
            imageKey,
            JSON.stringify(savedImageMetadata),
          )
          return response.uri
        }
        return imageUrl
      } else {
        return imageUrl
      }
    }
  } catch (error) {
    return imageUrl
  }
}

const removeCachedImage = async (key: string, hours: number) => {
  try {
    const metadataRaw = await AsyncStorage.getItem(key)
    if (metadataRaw) {
      const now = new Date()
      const metadataImage: ImageMetadata = JSON.parse(metadataRaw)
      const metadataDate = new Date(metadataImage.savedAt)
      metadataDate.setHours(metadataDate.getHours() + (hours || 0))
      if ((hours === 0 || metadataDate < now) && metadataImage.path) {
        await FileSystem.deleteAsync(metadataImage.path, { idempotent: true })
        await AsyncStorage.removeItem(key)
      }
    }
  } catch (error) {}
}

export const removeCachedImages = async (hours = 0) => {
  const keys = await AsyncStorage.getAllKeys()
  const cachedImagesKeys = keys.filter((key) =>
    key.includes(IMAGE_CACHED_PREFIX),
  )
  return Promise.all(
    cachedImagesKeys.map((key) => removeCachedImage(key, hours)),
  )
}
