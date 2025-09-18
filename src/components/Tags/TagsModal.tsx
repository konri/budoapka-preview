import CloseIcon from '@assets/icons/closeIcon.svg'
import { useTagsContext, useTagsDataContext } from '@components/Tags/TagsProvider'
import Checkbox from '@components/shared/Checkbox'
import InputWithLabel from '@components/shared/InputWithLabel'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import { Spinner } from '@ui-kitten/components'
import * as sea from 'node:sea'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Modal, Pressable, SafeAreaView, ScrollView, View } from 'react-native'
import AddProjectIcon from "@assets/icons/add_project.svg";

interface TagsModalProps {
  isOpen: boolean
  setIsOpen: (isOpen: boolean) => void
}

const TagsModal = ({ isOpen, setIsOpen }: TagsModalProps) => {
  const { t } = useTranslation()
  const [search, setSearch] = useState('')
  const { tags } = useTagsDataContext()
  const { selectedTags, toggleSelectTag, saveNewTag, savingCustomTagLoading, clearSelectedTags } =
      useTagsContext()
  const handleAddUpdate = useCallback(() => {
    setIsOpen(false)
  }, [])

  const handleClose = () => {
    clearSelectedTags()
    setIsOpen(false)
  }

  const searchedTags = useMemo(() => {
    return tags
        .filter((tag) => tag.name.toLowerCase().includes(search.toLowerCase()))
        .sort((a, b) => a.name.localeCompare(b.name))
  }, [tags, search])

  const saveCustomTag = useCallback(() => {
    saveNewTag(search).then(() => {
      setSearch('')
    })
  }, [search])
  return (
      <Modal animationType="slide" transparent visible={isOpen}>
        <View className="flex-1 bg-black/50 backdrop-blur-sm">
        <SafeAreaView className="flex-1 bg-mainBg">
        <ScrollView
            className="flex-1  px-2 backdrop-blur-sm"
            contentContainerStyle={{
              flexGrow: 1,
              width: '100%',
              alignItems: 'center',
            }}>
          <View className="mx-2 flex-1 w-full rounded-[8px] border border-inactive bg-white px-2 py-3 lg:m-7 lg:h-auto  lg:min-h-[500px] lg:w-[600px] lg:px-0">
            <View className="flex-row items-center justify-between px-5">
              <Text variant={TextVariantTypes.DEFAULT_18}>{t('Tags.title')}</Text>
              <Pressable onPress={handleClose}>
                <CloseIcon />
              </Pressable>
            </View>

            <View className="border-0.5 mx-5 my-3 border-inactive" />

            <View className="mx-5 my-3">
              <InputWithLabel
                  inputLabel={t('Tags.search')}
                  value={search}
                  handleValueChange={setSearch}
              />
              <ScrollView>
                {searchedTags.length > 0 &&
                    searchedTags.map((tag) => (
                        <Pressable
                            onPress={() => toggleSelectTag(tag.id)}
                            key={tag.id}
                            className="border-0.5 my-2 h-40px flex-row items-center justify-between rounded-[8px] border-neutral bg-white px-2 py-2">
                          <View className="flex-column">
                            <Text variant={TextVariantTypes.DEFAULT_16}>{tag.name}</Text>
                          </View>
                          <Checkbox
                              isSelected={!!selectedTags.find((selectedTag) => selectedTag.id === tag.id)}
                          />
                        </Pressable>
                    ))}
              </ScrollView>

              {search.length > 0 && searchedTags.length === 0 && (
                  <Pressable
                      onPress={saveCustomTag}
                      disabled={savingCustomTagLoading}
                      className="border-0.5 my-2 h-40px flex-row items-center justify-between rounded-[8px] border-neutral bg-mainAccent px-4 py-2">
                    <View className="w-full flex-row justify-between items-center">
                      {savingCustomTagLoading && <Spinner status="control" />}
                      {!savingCustomTagLoading && (
                          <Text variant={TextVariantTypes.WHITE_17}>
                            {t('Tags.saveCustom', { name: search })}
                          </Text>
                      )}
                      <AddProjectIcon />
                    </View>
                  </Pressable>
              )}

              {tags.length === 0 && (
                  <Text variant={TextVariantTypes.NEUTRAL_14}>{t('Tags.saveNewCustomTag')}</Text>
              )}
            </View>

            <View className="flex items-center px-4">
              <Pressable
                  onPress={handleAddUpdate}
                  className="h-40px px-4 w-full items-center justify-center rounded-[8px] bg-mainAccent">
                <Text variant={TextVariantTypes.WHITE_17}>{t('Tags.save')}</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
        </SafeAreaView>
        </View>
      </Modal>
  )
}

export default TagsModal
