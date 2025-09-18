import { useMutation } from '@apollo/client'
import CloseIcon from '@assets/icons/closeIcon.svg'
import TaskIcon from "@assets/icons/taskIcon.svg";
import JournalIcon from "@assets/icons/journalIcon.svg";
import DocsIcon from "@assets/icons/docsIcon.svg";
import FavouriteIcon from "@assets/icons/unfavourite.svg";
import { useRouter } from 'expo-router'
import { ProjectHeaderMenuItems } from '@components/Header/ProjectMenu'
import MenuItem from "@components/Menu/MenuItem";
import { MenuItemProps } from '@components/Menu/menuItems'
import ProjectStateIcon from '@components/ProjectsContent/ProjectStateIcon'
import Text from '@components/shared/Text'
import { UserRole } from '@config/model/userRole'
import { TextVariantTypes } from '@constants/textVariants'
import { useUserStore } from '@store/user'
import React, { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Modal, Pressable, ScrollView, View, SafeAreaView } from 'react-native'

import { ProjectDTO, TOGGLE_FAVOURITE } from '@/apollo/queries/projects.schema'
import { ProjectStatusBadge } from "@components/ProjectsContent/ProjectStateModal";

interface ProjectDetailsModalProps extends ProjectDTO {
  open: boolean
  close: () => void
  refetch: () => void
}

const ProjectDetailsModal: React.FC<ProjectDetailsModalProps> = ({
                                                                   open,
                                                                   close,
                                                                   name,
                                                                   color,
                                                                   state,
                                                                   company,
                                                                   city,
                                                                   address,
                                                                   id,
                                                                   refetch,
                                                                 }: ProjectDetailsModalProps) => {
  const { t } = useTranslation()
  const role = useUserStore((state) => state.role)
  const router = useRouter()
  const [toggleFavourite] = useMutation(TOGGLE_FAVOURITE)

  const menuItems: MenuItemProps[] = useMemo(() => {
    return [
      {
        id: 'journal',
        Icon: JournalIcon,
        isDark: false,
        onClick: () => {
          router.push({
            pathname: '/(withDrawer)/project/[id]',
            params: { id, tab: ProjectHeaderMenuItems.JOURNAL },
          })
        },
      },
      {
        id: 'tasks',
        Icon: TaskIcon,
        isDark: false,
        onClick: () => {
          router.push({
            pathname: '/(withDrawer)/project/[id]',
            params: {
              id,
              tab:
                  role === UserRole.CLIENT
                      ? ProjectHeaderMenuItems.MY_TASKS
                      : ProjectHeaderMenuItems.TASKS,
            },
          })
        },
      },
      {
        id: 'docs',
        Icon: DocsIcon,
        isDark: false,
        onClick: () => {
          router.push({
            pathname: '/(withDrawer)/project/[id]',
            params: { id, tab: ProjectHeaderMenuItems.DOCS },
          })
        },
      },
      {
        id: 'favourite',
        Icon: FavouriteIcon,
        isDark: false,
        onClick: () => {
          toggleFavourite({ variables: { projectId: id } }).then(() => refetch())
        },
      },
    ]
  }, [toggleFavourite, refetch, id, role, router])
  return (
      <Modal animationType="slide" transparent visible={open}>
        <View className='flex-1 bg-black/50 backdrop-blur-sm'>
        <SafeAreaView className='flex-1'>
        <ScrollView
            className="flex-1"
            contentContainerStyle={{
              flexGrow: 1,
              width: '100%',
              alignItems: 'center',
            }}>
          <View className="lg:m-7 w-full flex-1 rounded-[8px] px-2 lg:px-[24px] py-3 lg:w-[600px] lg:px-0">
            <View className="lg:mx-7 h-auto rounded-[8px] border border-inactive bg-white px-4 py-4">
              <View className="flex-row items-center justify-between pl-4">
                <Text variant={TextVariantTypes.DEFAULT_17}>{t('Projects.projectDetails')}</Text>
                <Pressable onPress={close}>
                  <CloseIcon />
                </Pressable>
              </View>
              <View className="border-0.5 w-full border-inactive" />
              <View className="justify-between px-4 ">
                <View className="mb-3 mt-4 flex-row justify-between">
                  <Text variant={TextVariantTypes.DEFAULT_16}>{name}</Text>
                </View>
                {/*<View*/}
                {/*  className="w-full h-10px rounded-[8px]"*/}
                {/*  style={{ backgroundColor: color }}*/}
                {/*/>*/}

                <View className="border-0.5 w-full border-inactive" />

                <View className="mb-2 mt-2 flex-row items-center justify-between">
                  <Text variant={TextVariantTypes.NEUTRAL_14}>{t('Projects.item.state')}</Text>
                  <View className="flex-row items-center justify-between">
                    <ProjectStatusBadge status={state} />
                  </View>
                </View>

                <View className="border-0.5 mb-3 mt-1 w-full border-inactive" />

                <View className="mb-2">
                  <Text variant={TextVariantTypes.NEUTRAL_14}>{t('Projects.item.company')}</Text>
                  <Text variant={TextVariantTypes.DEFAULT_16}>{company.name}</Text>
                </View>

                <View className="mb-2">
                  <Text variant={TextVariantTypes.NEUTRAL_14}>{t('Projects.item.location')}</Text>
                  <Text variant={TextVariantTypes.DEFAULT_16}>{address}</Text>
                  <Text variant={TextVariantTypes.DEFAULT_16}>{city}</Text>
                </View>
              </View>

              <View className=" border-0.5 w-full border-inactive" />
              <View className="justify-between px-4 ">
                {menuItems.map((item: MenuItemProps) => (
                    <MenuItem key={item.id} {...item} params={{ id }} onRedirect={() => close()} />
                ))}
              </View>
              {/*<View*/}
              {/*  className="absolute -left-3 -top-3 h-40px w-40px rounded-[8px]"*/}
              {/*  style={{ backgroundColor: color }}*/}
              {/*/>*/}
            </View>
          </View>
        </ScrollView>
        </SafeAreaView>
        </View>
      </Modal>
  )
}

export default ProjectDetailsModal
