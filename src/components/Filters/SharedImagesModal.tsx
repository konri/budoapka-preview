import { SharedImagesSection } from '@components/OverviewScreen/SharedImagesSection'
import HeaderNav from '@components/shared/HeaderNav'
import React from 'react'
import { Modal, SafeAreaView, View } from 'react-native'

interface SharedImagesModalProps {
  isOpen: boolean
  setIsOpen: (open: boolean) => void
  projectId: string
}

const SharedImagesModal = ({ isOpen, setIsOpen, projectId }: SharedImagesModalProps) => {
  return (
    <Modal animationType="slide" transparent visible={isOpen}>
      <View className="flex-1 bg-black/50 backdrop-blur-sm">
        <SafeAreaView className="flex-1">
      <View
        className="flex-1 items-center backdrop-blur-sm "
        style={{
          flexGrow: 1,
          width: '100%',
          alignItems: 'center',
        }}>
        <View className="w-full flex-1 rounded-[8px] border border-inactive bg-mainBg px-2 py-3 lg:m-7 lg:w-[600px] lg:px-0 lg:px-[24px]">
          <HeaderNav label="" closeCallback={() => setIsOpen(false)} />
          <SharedImagesSection projectId={projectId} />
        </View>
      </View>
      </SafeAreaView>
      </View>
    </Modal> 
  )
}

export default SharedImagesModal
