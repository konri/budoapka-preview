import CloseIcon from '@assets/icons/closeIcon.svg'
import ProjectStateIcon from '@components/ProjectsContent/ProjectStateIcon'
import Text from '@components/shared/Text'
import { ProjectState } from '@config/model/project'
import { TextVariantTypes } from '@constants/textVariants'
import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Modal, Pressable, SafeAreaView, ScrollView, View } from 'react-native'
import Checkbox from "@components/shared/Checkbox";

interface ProjectStateModalProps {
  open: boolean
  close: () => void
  state: ProjectState
  confirm: (state: ProjectState) => void
}


type Props = {
  status: ProjectState;
};

const statusConfig: Record<ProjectState, { label: string; color: string }> = {
  [ProjectState.CREATED]: { label: "TO DO", color: "bg-gray-200 text-gray-700" },
  [ProjectState.ACTIVE]: { label: "IN PROGRESS", color: "bg-blue-100 text-blue-700" },
  [ProjectState.FINISHED]: { label: "DONE", color: "bg-green-100 text-green-700" },
  [ProjectState.CANCELED]: { label: "CANCELED", color: "bg-red-100 text-red-700" },
  [ProjectState.ARCHIVED]: { label: "ARCHIVED", color: "bg-yellow-100 text-yellow-800" },
  [ProjectState.ON_HOLD]: { label: "ON HOLD", color: "bg-gray-300 text-gray-700" },
};

export const ProjectStatusBadge: React.FC<Props> = ({ status }) => {
  const config = statusConfig[status];
  const { t } = useTranslation()

  return (
      <Text
          className={`px-2 py-1 text-xs font-semibold rounded ${config.color} text-center`}
      >
      {t(`Projects.state.${status}`)}
    </Text>
  );
};


const ProjectStateModal: React.FC<ProjectStateModalProps> = ({ open, close, state, confirm }) => {
  const { t } = useTranslation()
  const [stateLocal, setStatetLocal] = useState<ProjectState>(state)
  return (
      <Modal animationType="slide" transparent visible={open}>
        <View className="flex-1 bg-black/50 backdrop-blur-sm">
        <SafeAreaView className="flex-1">
        <ScrollView
            className="flex-1 ibackdrop-blur-sm"
            contentContainerStyle={{
              flexGrow: 1,
              width: '100%',
              alignItems: 'center',
            }}>
          <View className="lg:m-7 w-full flex-1 rounded-[8px] px-2 lg:px-[24px] py-3 lg:w-[600px] lg:px-0">
            <View className="lg:mx-7 h-auto rounded-[8px] border border-inactive bg-white px-4 py-4">
              <View className="flex-row items-center justify-between pl-4">
                <Text variant={TextVariantTypes.DEFAULT_17}>{t('Projects.projectStatus')}</Text>
                <Pressable onPress={close}>
                  <CloseIcon />
                </Pressable>
              </View>
              <View className="border-0.5 my-2 w-full border-inactive" />
              <View className="mt-2 items-center justify-between px-4">
                {Object.keys(ProjectState).map((key) => (
                    <View key={key} className="w-full flex-col items-center justify-center">
                      <Pressable
                          className={`w-full flex-row items-center justify-between`}
                          onPress={() => setStatetLocal(ProjectState[key as keyof typeof ProjectState])}>
                        <ProjectStatusBadge status={ProjectState[key as keyof typeof ProjectState]} />
                        <Checkbox isSelected={(key as keyof typeof ProjectState) === stateLocal} />
                      </Pressable>
                      <View className="border-0.5 my-3 w-full border-inactive" />
                    </View>
                ))}

                <Pressable
                    onPress={() => confirm(stateLocal)}
                    className="h-40px w-full items-center justify-center rounded-[8px] bg-mainAccent">
                  <Text variant={TextVariantTypes.WHITE_17}>{t('FilterModal.apply')}</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </ScrollView>
        </SafeAreaView>
        </View>
      </Modal>
  )
}

export default ProjectStateModal
