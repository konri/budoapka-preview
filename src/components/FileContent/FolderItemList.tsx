import MemberAvatar from '@components/CreateProject/MemberAvatar'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import { useGlobalSearchParams, useRouter } from 'expo-router'
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Image, Pressable, View } from 'react-native'

import { FolderFileDto } from '@/apollo/queries/docs.schema'
import { formatDateWithFullDay } from "@components/Filters/DateRangeSelector";
import i18n from "i18next";
import { isMobile } from "@/services/mobile.service";

interface FolderItemProps {
  folder: FolderFileDto
  isDark: boolean
}

const FolderItemList = ({ folder, isDark }: FolderItemProps) => {
  const { t } = useTranslation()
  const router = useRouter()

  const params = useGlobalSearchParams()
  const showFilesList = useCallback(() => {
    router.setParams({ ...params, folderId: folder.id })
  }, [folder])
  return (
    <>
      <View className="flex w-full flex-row items-center">
        <View
          className={`flex mb-3 lg:mb-0 rounded-[8px] lg:rounded-none border min-h-[50px] px-2 lg:px-0 w-full flex-col lg:border-b-0 border-[#DCDCDC] lg:flex-row ${isDark && !isMobile ? 'bg-[#EAEAEA]' : 'bg-white'}`}>
          <View className="flex w-full lg:px-4 justify-center  border-[#DCDCDC] lg:w-[300px] lg:w-[30%]">
            <Text variant={TextVariantTypes.NEUTRAL_12} className="flex lg:hidden">{t('FolderFiles.item.name')}</Text>
            <Text variant={TextVariantTypes.DEFAULT_12}>{folder.name}</Text>
          </View>

          <View className="flex w-full justify-center  border-[#DCDCDC] lg:px-1 lg:w-[250px] lg:w-[35%] mt-3 lg:m-0">
            <Text variant={TextVariantTypes.NEUTRAL_12} className="flex lg:hidden">{t('FolderFiles.item.access')}</Text>
            {folder.users ? (
              <View className="w-auto">
                {folder.users.length === 0 && (
                  <Text variant={TextVariantTypes.DEFAULT_12}>{t('FolderFiles.allAccess')}</Text>
                )}
                {folder.users.map((user) => (
                  <View className="flex-row justify-between py-3">
                    {user.picture && <MemberAvatar medium picture={user.picture} />}

                    <View className="flex-1 flex-row lg:items-center justify-between">
                      <Text variant={TextVariantTypes.DEFAULT_14}>{user.name}</Text>
                    </View>
                  </View>
                ))}
              </View>
            ) : (
              <Text variant={TextVariantTypes.DEFAULT_14}>{t('Tasks.feed.noTaskExecutive')}</Text>
            )}
          </View>
          <View className="flex w-full lg:items-center justify-center  border-[#DCDCDC] lg:text-center lg:w-[150px] lg:w-[20%] mt-3 lg:m-0">
            <Text variant={TextVariantTypes.NEUTRAL_12} className="flex lg:hidden">{t('FolderFiles.item.created')}</Text>
            <Text variant={TextVariantTypes.DEFAULT_12}>
              {formatDateWithFullDay(new Date(folder.createdAt), i18n.language)}
            </Text>
          </View>

          <View className="flex w-full lg:items-center justify-center  border-b lg:border-b-0 border-[#DCDCDC] lg:px-2 lg:w-[100px] lg:w-[15%] mt-3 lg:m-0">
            <Pressable onPress={showFilesList}>
              <Text variant={TextVariantTypes.NEUTRAL_12} className="!text-mainAccent">
                {t('FolderFiles.show')}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </>
  )
}

export default FolderItemList
