import { ImagePickerAsset } from 'expo-image-picker'
import { DocumentPickerAsset } from 'expo-document-picker'
import * as SecureStore from 'expo-secure-store'
import { Config } from '@config/appConfig'
import * as FileSystem from 'expo-file-system'
import { FileSystemUploadType } from 'expo-file-system'

export interface UploadFileResponse {
  id: string
  fileName: string
  filePath: string
    filePreview?: string
  fileMimeType: string
  size: string
}

export const uploadFile = async (
  file: DocumentPickerAsset | ImagePickerAsset,
): Promise<UploadFileResponse> => {
  const accessToken = await SecureStore.getItemAsync(Config.TOKEN_KEY)

  const uploadFileResult = await FileSystem.uploadAsync(
    `${Config.API_URL}/upload/file`,
    file.uri,
    {
      httpMethod: 'POST',
      uploadType: FileSystemUploadType.MULTIPART,
      fieldName: 'file',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  )

  return JSON.parse(uploadFileResult.body)
}
