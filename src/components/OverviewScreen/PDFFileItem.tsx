import React from 'react'
import { Pressable } from 'react-native'
import PdfIcon from '@assets/icons/pdfIcon.svg'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import { UploadedFile } from '@/apollo/queries/overview.schema'
import { usePdfStore } from '@store/pdf'

interface PRFFileItemProps {
  file: UploadedFile
}

const PDFFileItem = ({ file }: PRFFileItemProps) => {
  const setFileUri = usePdfStore((state) => state.setFileUri)

  return (
    <>
      <Pressable
        onPress={() => setFileUri(file.filePath)}
        className="my-0.5 items-center px-5 flex-row border border-inactive rounded-10px shadow-xl w-full h-12 bg-white"
      >
        <PdfIcon />
        <Text
          numberOfLines={1}
          variant={TextVariantTypes.DEFAULT_14}
          className="ml-5"
        >
          {file.fileName}
        </Text>
      </Pressable>
    </>
  )
}

export default PDFFileItem
