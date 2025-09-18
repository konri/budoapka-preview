import React, { useState } from 'react'
import Text from '@components/shared/Text'
import { Pressable, View } from 'react-native'

import { useTranslation } from 'react-i18next'
import { useTagsContext } from '@components/Tags/TagsProvider'
import TagsModal from '@components/Tags/TagsModal'
import { TextVariantTypes } from '@constants/textVariants'
import AddIcon from '@assets/icons/addIcon.svg'

const TagsSelector = ({ disable = false }) => {
  const { t } = useTranslation()
  const { selectedTags } = useTagsContext()
  const [selectTagsOpen, setSelectTagsOpen] = useState(false)

  return (
    <>
      <Pressable
        onPress={() => !disable && setSelectTagsOpen(true)}
        className="w-full"
      >
        <View className="flex w-full">
          <View className="flex flex-row items-center justify-between py-3">
            <Text variant={TextVariantTypes.DEFAULT_16}>
              {t('Tags.selectTitle')}
            </Text>
            <View className="flex-1 ml-5 border-0.5 h-0 border-neutral" />
          </View>
          <View
            className={`rounded-2xl w-full items-center justify-center py-3 bg-white border border-inactive ${disable ? 'opacity-25' : 'opacity-100'}`}
          >
            <View className="flex-row flex-wrap items-center justify-between px-2">
              <View className="mx-2">
                <AddIcon />
              </View>
              {selectedTags.length > 0 &&
                selectedTags
                  .sort((a, b) => a.name.localeCompare(b.name))
                  .map((tag) => (
                    <View
                      key={tag.id}
                      className="border bg-white border-inactive flex-grow mx-2 px-2 py-1 rounded-[8px] mt-2 items-center"
                    >
                      <Text
                        variant={TextVariantTypes.INPUT_LABEL}
                        className="text-neutral"
                      >
                        {t(`Tags.hashtags.${tag.name}`, tag.name)}
                      </Text>
                    </View>
                  ))}
              {selectedTags.length === 0 && (
                <Text variant={TextVariantTypes.INPUT_LABEL}>
                  {t('Tags.press')}
                </Text>
              )}
            </View>
          </View>
        </View>
      </Pressable>
      <TagsModal isOpen={selectTagsOpen} setIsOpen={setSelectTagsOpen} />
    </>
  )
}

export default TagsSelector
