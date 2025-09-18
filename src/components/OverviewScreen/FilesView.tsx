import React from 'react'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import { View } from 'react-native'
import { useTranslation } from 'react-i18next'
import PDFFileItem from '@components/OverviewScreen/PDFFileItem'
import {UploadedFileDto} from "@/apollo/shared/model";

interface FilesViewProps {
  files: UploadedFileDto[]
}

const FilesView = ({ files }: FilesViewProps) => {
  const { t } = useTranslation()
  return (
    <View>
      <View className="flex-row justify-center items-center my-3">
        <Text variant={TextVariantTypes.DEFAULT_18}>{t('Overview.files')}</Text>
        <View className="border-inactive flex-1 border-0.5 h-0 mx-5" />
        <Text variant={TextVariantTypes.NEUTRAL_16}>{files.length}</Text>
      </View>

      {!!files.length &&
        files.map((file) => <PDFFileItem key={file.filePath} file={file} />)}
    </View>
  )
}

export default FilesView
