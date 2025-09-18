import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Dimensions, Modal, Pressable, TouchableWithoutFeedback, View } from 'react-native'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import BackArrow from '@assets/icons/backArrow.svg'
import Checkbox from '@components/shared/Checkbox'
import WarningIcon from '@assets/icons/warning.svg'
import { ProjectDTO } from '@/apollo/queries/projects.schema'
import { useTranslation } from 'react-i18next'
import { useTruncateName } from '@/services/useTruncateName'

interface ProjectsDropdownProps {
  projects: ProjectDTO[]
  selectedProjectId: string
  mobile?:boolean
  setSelectedProjectId: (projectId: string) => void
}

const width = Dimensions.get('window').width
const ProjectsDropdown = ({
                            projects,
                            mobile,
                            selectedProjectId,
                            setSelectedProjectId,
                          }: ProjectsDropdownProps) => {
  const { t } = useTranslation()
  const [isOpen, setIsOpen] = useState(false)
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
    rotation.value = withTiming(isOpen ? 90 : 270)
  }, [isOpen])

  useEffect(() => {
    if (isOpen && dropdownRef.current) {
      dropdownRef.current.measure((x, y, width, height, pageX, pageY) => {
        setDropdownPosition({ top: pageY + height, left: pageX, width });
      });
    }
  }, [isOpen]);

  const selectedProject = useMemo(() => {
    return projects.find((project) => project.id === selectedProjectId)
  }, [selectedProjectId, projects])

  const handleProjectSelect = useCallback((projectId: string) => {
    setSelectedProjectId(projectId)
    setIsOpen(false)
  }, [])

  const projectName = useTruncateName(selectedProject?.name || '', mobile? 20 : 40)

  return (
      <View
          ref={dropdownRef}
          className={`rounded-[8px] border border-neutral bg-white lg:min-h-40px items-center ${mobile ? 'px-2' : 'w-full py-2 px-5 ' }`}
      >
        <Pressable
            onPress={() => setIsOpen(!isOpen)}
            className={`${!mobile ? 'w-full' : 'w-auto min-w-[170px]'} gap-4 flex-row justify-between items-center`}
        >
          {selectedProject ? (
              <View className="flex-column">
                <Text variant={TextVariantTypes.DEFAULT_16}>
                  {projectName}
                </Text>
                <Text variant={TextVariantTypes.NEUTRAL_14} className={mobile ? "hidden lg:flex": ''}>
                  {`${selectedProject.address}, ${selectedProject.city}`}
                </Text>
              </View>
          ) : (
              <Text variant={TextVariantTypes.DEFAULT_16}>
                {t('Overview.PostUpdate.chooseProject')}
              </Text>
          )}

          <View className="flex-row justify-between items-center">
            {selectedProject && (
                <View className="flex-row justify-between items-center">
                  {selectedProject.isExpired && (
                      <WarningIcon width={18} height={18} className="m-2" />
                  )}
                  {/*<View className="h-20px w-20px rounded-[8px] border-0.5 border-neutral justify-center items-center p-[5px] mr-3">*/}
                  {/*  <View*/}
                  {/*    className="w-full h-full rounded-[8px]"*/}
                  {/*    style={{*/}
                  {/*      backgroundColor: selectedProject?.color,*/}
                  {/*    }}*/}
                  {/*  />*/}
                  {/*</View>*/}
                </View>
            )}

            <Animated.View style={rotationStyle}>
              <BackArrow width={8} height={mobile? 10 : 15} />
            </Animated.View>
          </View>
        </Pressable>

        {isOpen && (
            <Modal
                transparent
                animationType="none"
                visible={isOpen}
                onRequestClose={() => setIsOpen(false)}
            >
              <TouchableWithoutFeedback onPress={() => setIsOpen(false)}>
                <View style={{ flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.2)' }}>
                  <View
                      style={{
                        position: 'absolute',
                        top: dropdownPosition.top,
                        left: 20,
                        width: width - 40, // Set width dynamically
                        borderRadius: 12,
                        borderWidth: 1,
                        borderColor: '#ccc',
                        backgroundColor: 'white',
                        shadowColor: '#000',
                        shadowOffset: { width: 0, height: 2 },
                        shadowOpacity: 0.25,
                        shadowRadius: 4,
                        elevation: 5,
                        padding: 10,
                      }}
                  >
                    {[...projects]
                        .sort((a, b) => {
                          if (a.isExpired === b.isExpired) {
                            return (
                                new Date(b.lastUpdate).getTime() -
                                new Date(a.lastUpdate).getTime()
                            );
                          }
                          return a.isExpired ? 1 : -1;
                        })
                        .map((project) => (
                            <Pressable
                                onPress={() => handleProjectSelect(project.id)}
                                key={project.id}
                                className="w-full flex-row justify-between items-center py-2"
                            >
                              <View className="flex-column">
                                <Text variant={TextVariantTypes.DEFAULT_16}>
                                  {project.name}
                                </Text>
                                <Text variant={TextVariantTypes.NEUTRAL_14}>
                                  {`${project.address}, ${project.city}`}
                                </Text>
                              </View>

                              <View className="flex-row justify-between items-center">
                                {project.isExpired && (
                                    <WarningIcon width={18} height={18} className="m-2" />
                                )}
                                <Checkbox isSelected={selectedProjectId === project.id} />
                              </View>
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

export default ProjectsDropdown