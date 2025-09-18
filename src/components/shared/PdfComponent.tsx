import React, { useCallback, useRef, useState } from 'react'
import { Modal, Pressable, SafeAreaView, StyleSheet, View } from 'react-native'
import Pdf from 'react-native-pdf'
import { usePdfStore } from '@store/pdf'
import CloseIcon from '@assets/icons/closeIcon.svg'
import Text from '@components/shared/Text'
import { useTranslation } from 'react-i18next'
import BackArrow from '@assets/icons/backArrow.svg'
import Colors from '@constants/colors'

const PdfComponent = () => {
  const { t } = useTranslation()

  const fileUri = usePdfStore((state) => state.fileUri)
  const clearStore = usePdfStore((state) => state.clearStore)

  const ref = useRef(null)

  const [currentPage, setCurrentPage] = useState(1)
  const [numOfPages, setNumOfPages] = useState(0)

  const source = {
    uri: fileUri,
    cache: true,
  }

  const handlePdfLoad = useCallback((loadedNumOfPages: number) => {
    setNumOfPages(loadedNumOfPages)
  }, [])

  const handleNextPage = () => {
    // @ts-ignore
    ref.current?.setPage(currentPage + 1)
    setCurrentPage(currentPage + 1)
  }

  const handlePrevPage = () => {
    // @ts-ignore
    ref.current?.setPage(currentPage - 1)
    setCurrentPage(currentPage - 1)
  }

  const handlePageChanged = useCallback((page: number) => {
    setCurrentPage(page)
  }, [])

  return (
    <Modal animationType="slide" visible={!!fileUri}>
      <View className="flex-1 bg-black/50 backdrop-blur-sm">
        <SafeAreaView className="flex-1">
        <View className="h-40px w-full bg-pdfBg border-b border-inactive flex-row justify-between items-center">
          <View className="flex-row gap-5 px-3">
            <Pressable onPress={handlePrevPage} disabled={currentPage === 1}>
              <BackArrow fill={currentPage === 1 ? Colors.inactive : 'black'} />
            </Pressable>
            <Pressable
              onPress={handleNextPage}
              disabled={currentPage === numOfPages}
            >
              <BackArrow
                fill={currentPage === numOfPages ? Colors.inactive : 'black'}
                className="rotate-180"
              />
            </Pressable>
          </View>

          <View className="flex-row absolute w-full justify-center -z-10">
            <Text>{currentPage}</Text>
            <Text className="px-1">{t('Overview.of')}</Text>
            <Text>{numOfPages}</Text>
          </View>

          <Pressable onPress={() => clearStore()}>
            <CloseIcon />
          </Pressable>
        </View>

        <Pdf
          ref={ref}
          source={source}
          onLoadComplete={handlePdfLoad}
          onPageChanged={handlePageChanged}
          style={style.pdf}
        />
              </SafeAreaView>
      </View>
    </Modal>
  )
}

const style = StyleSheet.create({
  pdf: {
    flex: 1,
  },
})

export default PdfComponent
