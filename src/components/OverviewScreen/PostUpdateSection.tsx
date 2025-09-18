import { useMutation } from "@apollo/client";
import Button from "@components/Button/Button";
import PostUpdateModal from "@components/OverviewScreen/PostUpdateModal";
import Text from "@components/shared/Text";
import Colors from "@constants/colors";
import { TextVariantTypes } from "@constants/textVariants";
import { Spinner } from "@ui-kitten/components";
import { useRouter } from "expo-router";
import React, { useCallback, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Keyboard, Pressable, TextInput, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import SentIcon from "@/assets/icons/sent.svg";

import { CREATE_FEED } from "@/apollo/queries/overview.schema";
import { ProjectDTO } from "@/apollo/queries/projects.schema";

interface PostUpdateSectionProps {
  selectedProjectId?: string
  projects: ProjectDTO[]
  refetchFeeds: () => void
}

const PostUpdateSection = ({
  selectedProjectId,
  projects,
  refetchFeeds,
}: PostUpdateSectionProps) => {
  const { t } = useTranslation()
  const router = useRouter()
  const [isPostUpdateModalShow, setIsPostUpdateModalShow] = useState(false)

  const [createFeed, { loading }] = useMutation(CREATE_FEED)

  const isFocused = useSharedValue(false)

  const animatedStyle = useAnimatedStyle(() => {
    return {
      minHeight: withTiming(isFocused.value ? 180 : 50, { duration: 300 }),
    }
  })

  const [title, setTitle] = useState(t('Project.AddPostSection.defaultTitle'))
  const [description, setDescription] = useState('')

  const closeModal = useCallback(() => {
    setTitle('')
    setDescription('')
    refetchFeeds()
  }, [])

  const handleAddUpdate = () => {
    const projectId = selectedProjectId
    const project = projects.find((project) => project.id === projectId)
    if (!project) {
      return
    }

    if (project.isExpired) {
      router.navigate({
        pathname: '/(withoutDrawer)/subscription/expired',
        params: {
          isCompanyExpired: false,
          companyId: project.company.id,
          projectId: project.id,
          projectName: project.name,
          companyName: project.company.name,
          logoPath: project.company.logo?.filePath,
        },
      })
      return
    }
    createFeed({
      variables: {
        projectId,
        title,
        description,
        uploadedFiles: [],
        tags: [],
      },
    })
      .then(() => {
        closeModal()
      })
      .catch((err) => console.log(JSON.stringify(err, null, 2)))
  }

  const canAddUpdate = useMemo(
    () => selectedProjectId && title && description,
    [selectedProjectId, title, description]
  )

  const onOpenPostModal = useCallback(() => {
    setIsPostUpdateModalShow(true)
  }, [])

  return (
    <>
      <View className="w-full">
        {/*<Text className="mb-2" variant={TextVariantTypes.BOLD_16}>{t('Project.AddPostSection.title')}</Text>*/}
        <Animated.View
          style={[
            animatedStyle,
            {
              maxHeight: 250,
              borderRadius: 8,
              paddingLeft: 10,
              backgroundColor: '#fff',
              shadowColor: '#000',
              shadowOpacity: 0.1,
              shadowRadius: 10,
              marginBottom: 16,
            },
          ]}>
          <TextInput
            style={[
              {
                height: 80,
                fontSize: 16,
                    
                paddingVertical: 8,
                backgroundColor: 'transparent',
                width: '100%',
              },
            ]}
            value={description}
            onChangeText={(val) => setDescription(val)}
            placeholder={t('Project.AddPostSection.title')}
            placeholderTextColor="#aeaeae"
            multiline
            
            onFocus={() => (isFocused.value = true)}
            onBlur={() => (isFocused.value = false)}
            returnKeyType="done"
            blurOnSubmit
            onSubmitEditing={() => {
              handleAddUpdate()
              Keyboard.dismiss()
            }}
          />
        </Animated.View>

        <View className="flex w-full flex-row justify-between px-5 absolute bottom-6">
          <View className="w-[200px]">
            <Button textVariant={TextVariantTypes.WHITE_12} bgColor="bg-brown" text={t('Project.AddPostSection.addDetails')} onPress={onOpenPostModal} />
          </View>
          <View className="w-[150px]">
            <Pressable
              onPress={handleAddUpdate}
              disabled={!canAddUpdate}
              style={{
                backgroundColor: canAddUpdate ? Colors.mainAccent : Colors.inactive,
              }}
              className="h-[30px] w-full items-center justify-center rounded-[12px] bg-mainAccent">
              {loading ? (
                <Spinner status="basic" />
              ) : (
                <View className="flex-row items-center justify-center gap-2">
                  <Text variant={TextVariantTypes.WHITE_12}>
                    {t('Project.AddPostSection.send')}
                  </Text>
                  <SentIcon />
                </View>
              )}
            </Pressable>
          </View>
        </View>
      </View>

      <PostUpdateModal
        isOpen={isPostUpdateModalShow}
        setIsOpen={setIsPostUpdateModalShow}
        initialDescription={description}
        selectedProjectId={selectedProjectId}
        projects={projects}
        refetchFeeds={refetchFeeds}
      />
    </>
  )
}

export default PostUpdateSection
