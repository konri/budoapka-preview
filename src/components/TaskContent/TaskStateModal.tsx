import { Modal, Pressable, SafeAreaView, ScrollView, View } from "react-native";
import CloseIcon from '@assets/icons/closeIcon.svg'
import React, { useState } from 'react'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import { useTranslation } from 'react-i18next'
import { ProjectState } from '@config/model/project'
import { TaskState } from '@config/model/taskState'
import TaskStateIcon from '@components/TaskContent/TaskStateIcon'
import { TaskStatusBadge } from "@components/shared/TaskStatusDropdown";
import HeaderNav from "../shared/HeaderNav";

interface TaskStateModalProps {
  open: boolean
  close: () => void
  state: TaskState
  confirm: (state: TaskState) => void
}

const TaskStateModal: React.FC<TaskStateModalProps> = ({
                                                         open,
                                                         close,
                                                         state,
                                                         confirm,
                                                       }) => {
  const { t } = useTranslation()
  const [stateLocal, setStatetLocal] = useState<TaskState>(state)
  return (
      <Modal animationType={'slide'} transparent visible={open}>
        <View className="flex-1 bg-black/50 backdrop-blur-sm">
        <SafeAreaView className="flex-1">
        <ScrollView
            className="flex-1 ibackdrop-blur-sm"
            contentContainerStyle={{
              flexGrow: 1,
              width: '100%',
              alignItems: 'center',
            }}>
          <View className="rounded-[8px] lg:m-7 w-full h-auto px-2 lg:px-[24px] py-3 lg:w-[600px] lg:px-0">
            <View className="rounded-[8px] border-inactive lg:mx-7 border bg-white px-4 py-4">
              <HeaderNav
                label={t('Projects.projectStatus')}
                closeCallback={close}
              />
              <View className="my-2 w-full border-0.5 border-inactive" />
              <View className="mt-2 justify-between px-4 items-center">
                {Object.keys(TaskState).map((key) => (
                    <View
                        key={key}
                        className="flex-col w-full justify-center items-center"
                    >
                      <Pressable
                          className={`${(key as keyof typeof TaskState) === stateLocal ? 'opacity-100' : 'opacity-25'} justify-between items-center flex-row w-full`}
                          onPress={() =>
                              setStatetLocal(TaskState[key as keyof typeof TaskState])
                          }
                      >
                        <TaskStatusBadge status={TaskState[key as keyof typeof TaskState]} />
                      </Pressable>
                      <View className="my-3 w-full border-0.5 border-inactive" />
                    </View>
                ))}

                <Pressable
                    onPress={() => confirm(stateLocal)}
                    className="rounded-[8px] h-40px w-full bg-mainAccent justify-center items-center"
                >
                  <Text variant={TextVariantTypes.WHITE_17}>
                    {t('FilterModal.apply')}
                  </Text>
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

export default TaskStateModal
