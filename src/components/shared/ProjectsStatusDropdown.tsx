import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Modal, Pressable, TouchableWithoutFeedback, View } from "react-native";
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import BackArrow from '@assets/icons/backArrow.svg'
import ProjectStateIcon from '@components/ProjectsContent/ProjectStateIcon'
import Checkbox from '@components/shared/Checkbox'
import { ProjectState } from '@config/model/project'
import { useTranslation } from "react-i18next";
import { ProjectStatusBadge } from "@components/ProjectsContent/ProjectStateModal";

interface ProjectsStatusDropdownProps {
  state: ProjectState | undefined
  setSelectedProjectState: (state: ProjectState) => void
}

const ProjectsStatusDropdown = ({ state, setSelectedProjectState }: ProjectsStatusDropdownProps) => {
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

  const handleProjectSelect = useCallback((status: ProjectState) => {
    setSelectedProjectState(status)
    setIsOpen(false)
  }, [])

  return (
    <View
      ref={dropdownRef}
      className="border-1 relative z-50 h-[38px] min-h-40px items-center justify-center rounded-[8px] border border-[#ccc] bg-white px-4">
      <Pressable
        onPress={() => setIsOpen(!isOpen)}
        className="w-full flex-row items-center justify-between">
        {state ? (
          <View className="flex-column">
            <ProjectStatusBadge status={state} />
          </View>
        ) : (
          <Text variant={TextVariantTypes.NEUTRAL_12}>{t('Projects.filters.state')}</Text>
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
                  borderRadius: 8,
                  borderWidth: 1,
                  borderColor: '#ccc',
                  backgroundColor: 'white',
                  elevation: 5,
                }}>
                {Object.keys(ProjectState).map((key) => (
                  <Pressable
                    key={key}
                    className="z-50 min-h-[40px] w-full flex-row items-center justify-between px-4 py-2"
                    onPress={() =>
                      handleProjectSelect(ProjectState[key as keyof typeof ProjectState])
                    }>
                    <View className="flex flex-row items-center gap-2">
                      <ProjectStatusBadge status={ProjectState[key as keyof typeof ProjectState]} />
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

export default ProjectsStatusDropdown