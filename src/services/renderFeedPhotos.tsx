import React from 'react'
import { Image, Pressable, View, ViewProps } from 'react-native'
import PdfIcon from '@assets/icons/pdfIcon.svg'
import Text from '@components/shared/Text'
import GalleryImage from '@components/shared/GalleryImage'
import { UploadedFileDto } from '@/apollo/shared/model'
import { useTranslation } from 'react-i18next'

import dwgIcon from '@assets/icons/extensions/dwg.png'
import dxfIcon from '@assets/icons/extensions/dxf.png'
import dwtIcon from '@assets/icons/extensions/dwt.png'
import rvtIcon from '@assets/icons/extensions/rvt.png'
import rfaIcon from '@assets/icons/extensions/rfa.png'
import ifcIcon from '@assets/icons/extensions/ifc.png'
import skpIcon from '@assets/icons/extensions/skp.png'
import dsIcon from '@assets/icons/extensions/3ds.png'
import objIcon from '@assets/icons/extensions/obj.png'
import fbxIcon from '@assets/icons/extensions/fbx.png'
import pdfIcon from '@assets/icons/extensions/pdf.png'
import xlsIcon from '@assets/icons/extensions/xls.png'
import xlsxIcon from '@assets/icons/extensions/xlsx.png'
import dwfIcon from '@assets/icons/extensions/dwf.png'
import dwfxIcon from '@assets/icons/extensions/dwfx.png'
import pltIcon from '@assets/icons/extensions/plt.png'
import defaultIcon from '@assets/icons/extensions/default.png'

interface FileWrapperProps extends ViewProps {
  index: number
  openGallery: (index: number) => void
}

export const isPDFFile = (src: string) => src?.slice(-3) === 'pdf'

export const isImageFileByExtension = (fileName: string): boolean => {
  const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp'];
  const fileExtension = fileName.split('.').pop()?.toLowerCase();
  return fileExtension ? imageExtensions.includes(fileExtension) : false;
};

type ExtensionMap = {
  [key: string]: any;
};

const extensionToIcon: ExtensionMap = {
  ".dwg": dwgIcon,
  ".dxf": dxfIcon,
  ".dwt": dwtIcon,
  ".rvt": rvtIcon,
  ".rfa": rfaIcon,
  ".ifc": ifcIcon,
  ".skp": skpIcon,
  ".3ds": dsIcon,
  ".obj": objIcon,
  ".fbx": fbxIcon,
  ".pdf": pdfIcon,
  ".xls": xlsIcon,
  ".xlsx": xlsxIcon,
  ".dwf": dwfIcon,
  ".dwfx": dwfxIcon,
  ".plt": pltIcon,
};

export function getFileIcon(filename: string): string {
  const extension = "." + filename.split(".").pop()?.toLowerCase();

  return extensionToIcon[extension] || defaultIcon;
}

export const FileWrapper = ({
                              children,
                              style,
                              index,
                              openGallery,
                            }: FileWrapperProps) => {
  return (
      <Pressable
          style={style}
          className="border border-inactive rounded-[7px] overflow-hidden flex-1"
          onPress={() => openGallery(index)}
      >
        {children}
      </Pressable>
  )
}

export const FileItem = ({ src, name }: { src: string, name: string }) => {
  if (isImageFileByExtension(src) || isImageFileByExtension(name)) {
    return <GalleryImage picture={src} />
  }
  const fileIcon = getFileIcon(name);
  return (
      <View className="items-center justify-center w-full h-full">
        <Image
            source={fileIcon as any}
            className="w-[50px] h-[50px] lg:w-[100px] lg:h-[100px]"
        />
      </View>
  )
}

interface PhotoSectionProps {
  openGallery: (index: number) => void
  files: UploadedFileDto[]
  isComment?: boolean
}
export const PhotoSection = ({
                               openGallery,
                               files,
                               isComment = false,
                             }: PhotoSectionProps): React.ReactNode => {
  const { t } = useTranslation()
  const height = isComment ? 'h-[100px]' : 'h-[150px]'
  if (files.length === 1) {
    return (
        <View className={`${height} w-[150px]`}>
          <FileWrapper index={0} openGallery={openGallery}>
            <FileItem src={files[0].filePreview || files[0].filePath} name={files[0].fileName}/>
          </FileWrapper>
        </View>
    )
  }

  if (files.length === 2) {
    return (
        <View className={`flex-row ${height} w-[300px] gap-3`}>
          <FileWrapper
              key={files[0].filePath}
              index={0}
              className="mr-10px"
              openGallery={openGallery}
          >
            <FileItem src={files[0].filePreview || files[0].filePath}  name={files[0].fileName} />
          </FileWrapper>
          <FileWrapper
              key={files[1].filePath}
              index={1}
              className="ml-10px"
              openGallery={openGallery}
          >
            <FileItem src={files[1].filePreview || files[1].filePath} name={files[1].fileName} />
          </FileWrapper>
        </View>
    )
  }
  console.log('files', files)
  return (
      <>
        <View className="hidden lg:flex flex-col w-[450px]">
          <View className={`flex-row ${height} w-[450px] gap-3`}>
            <FileWrapper
                key={files[0].filePath}
                index={0}
                className="mr-10px"
                openGallery={openGallery}
            >
              <FileItem src={files[0].filePreview || files[0].filePath}  name={files[0].fileName} />
            </FileWrapper>
            <FileWrapper
                key={files[1].filePath}
                index={1}
                className="ml-10px"
                openGallery={openGallery}
            >
              <FileItem src={files[1].filePreview || files[1].filePath} name={files[1].fileName} />
            </FileWrapper>
            <FileWrapper
                key={files[2].filePath}
                index={2}
                className="ml-10px"
                openGallery={openGallery}
            >
              <FileItem src={files[2].filePreview || files[2].filePath} name={files[2].fileName} />
            </FileWrapper>
          </View>
          <Pressable
              onPress={() => openGallery(3)}
              className="w-full border border-inactive rounded-[7px] overflow-hidden p-2 mt-20px"
          >
            <Text className="self-center">
              + {files.length - 3} {t('Overview.photos')}
            </Text>
          </Pressable>
        </View>
        <View className={`flex lg:hidden flex-row ${height}`}>
          <View className="flex-1 mr-10px  w-[100px] lg:w-[200px]">
            <FileWrapper index={0} openGallery={openGallery}>
              <FileItem src={files[0].filePreview || files[0].filePath} name={files[0].fileName}/>
            </FileWrapper>
          </View>
          <View className="flex-1 ml-10px  w-[100px] lg:w-[200px]">
            <FileWrapper index={1} openGallery={openGallery}>
              <FileItem src={files[1].filePreview || files[1].filePath} name={files[1].fileName}/>
            </FileWrapper>
            <Pressable
                onPress={() => openGallery(2)}
                className="border border-inactive rounded-[7px] overflow-hidden p-2 mt-20px"
            >
              <Text className="self-center">
                + {files.length - 2} {t('Overview.photos')}
              </Text>
            </Pressable>
          </View>
        </View>
      </>
  )
}
