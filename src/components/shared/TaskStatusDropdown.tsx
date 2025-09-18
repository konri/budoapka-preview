import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Modal, Pressable, Task, TouchableWithoutFeedback, View } from "react-native";
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import BackArrow from '@assets/icons/backArrow.svg'
import Checkbox from '@components/shared/Checkbox'
import { useTranslation } from "react-i18next";
import { TaskState } from "@config/model/taskState";
import TaskStateIcon from "@components/TaskContent/TaskStateIcon";
import { ProjectState } from "@config/model/project";

interface TaskStatusDropdownProps {
  state: TaskState | undefined
  setSelectedProjectState: (state: TaskState) => void
}

const statusConfig: Record<TaskState, { label: string; color: string }> = {
  [TaskState.TO_DO]: { label: "TO DO", color: "bg-gray-200 text-gray-700" },
  [TaskState.IN_PROGRESS]: { label: "IN PROGRESS", color: "bg-blue-100 text-blue-700" },
  [TaskState.PENDING]: { label: "IN PROGRESS", color: "bg-blue-100 text-blue-700" },
  [TaskState.COMPLETED]: { label: "DONE", color: "bg-green-100 text-green-700" },
  [TaskState.CANCELLED]: { label: "CANCELED", color: "bg-red-100 text-red-700" },
  [TaskState.DEFERRED]: { label: "ARCHIVED", color: "bg-yellow-100 text-yellow-800" },
  [TaskState.ON_HOLD]: { label: "ON HOLD", color: "bg-gray-300 text-gray-700" },
};

type Props = {
  status: TaskState
}
export const TaskStatusBadge: React.FC<Props> = ({ status }) => {
  const config = statusConfig[status];
  const { t } = useTranslation()

  return (
    <Text
      className={`px-2 py-1 text-xs font-semibold rounded ${config.color} text-center`}
    >
      {t(`Tasks.state.${status}`)}
    </Text>
  );
};


const TaskStatusDropdown = ({ state, setSelectedProjectState }: TaskStatusDropdownProps) => {
  const [isOpen, setIsOpen] = useState(false)
  const { t } = useTranslation()
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0 })
  const dropdownRef = useRef<View>(null)

  const rotation = useSharedValue(270)

  const rotationStyle = useAnimatedStyle(() => ({
    transform: [
      {
        rotate: `${rotation.value}deg`,
      },
    ],
  }))

  useEffect(() => {
    if (isOpen) {
      rotation.value = withTiming(90)
    } else {
      rotation.value = withTiming(270)
    }
  }, [isOpen])

  useEffect(() => {
    if (isOpen && dropdownRef.current) {
      dropdownRef.current.measure((x, y, width, height, pageX, pageY) => {
        setDropdownPosition({ top: pageY + height, left: pageX })
      })
    }
  }, [isOpen])

  const handleProjectSelect = useCallback((status: TaskState) => {
    setSelectedProjectState(status)
    setIsOpen(false)
  }, [])

  return (
    <View
      ref={dropdownRef}
      className="border-1 relative z-50 h-[40px] min-h-40px items-center justify-center rounded-[8px] border border-[#ccc] bg-white px-4 ">
      <Pressable
        onPress={() => setIsOpen(!isOpen)}
        className="w-full flex-row items-center justify-between">
        {state ? (
          <View className="flex-column">
            <TaskStatusBadge status={state}/>
          </View>
        ) : (
          <Text variant={TextVariantTypes.NEUTRAL_12}>{t('Tasks.filters.state')}</Text>
        )}

        <View className="flex-row items-center justify-between">
          <Animated.View style={rotationStyle}>
            <BackArrow width={8} height={15} />
          </Animated.View>
        </View>
      </Pressable>

      {isOpen && (
        <Modal
          transparent
          animationType="none"
          visible={isOpen}
          onRequestClose={() => setIsOpen(false)}>
          <TouchableWithoutFeedback onPress={() => setIsOpen(false)}>
            <View style={{ flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.2)' }}>
              <View
                style={{
                  position: 'absolute',
                  top: dropdownPosition.top,
                  left: dropdownPosition.left,
                  width: 200,
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: '#ccc',
                  backgroundColor: 'white',
                  elevation: 5,
                }}>
                {Object.keys(TaskState).map((key) => (
                  <Pressable
                    key={key}
                    className="z-50 min-h-[40px] w-full flex-row items-center justify-between px-4 py-2"
                    onPress={() =>
                      handleProjectSelect(TaskState[key as keyof typeof TaskState])
                    }>
                    <View className="flex flex-row items-center gap-2">
                      <TaskStatusBadge status={TaskState[key as keyof typeof TaskState]} />
                    </View>
                    <Checkbox isSelected={state === key} />
                  </Pressable>
                ))}
              </View>
            </View>
          </TouchableWithoutFeedback>
        </Modal>
      )}
    </View>
  )
}

export default TaskStatusDropdown