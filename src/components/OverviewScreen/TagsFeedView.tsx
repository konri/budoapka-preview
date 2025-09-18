import React from 'react'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import { View } from 'react-native'
import { useTranslation } from 'react-i18next'
import { TagDTO } from '@/apollo/queries/tags.scehma'

interface TagsFeedViewProps {
  tags: TagDTO[]
  listView?: boolean
}

const TagsFeedView = ({ tags, listView }: TagsFeedViewProps) => {
  const { t } = useTranslation()
  if (listView && tags.length === 0) {
    return null
  }

  if (listView) {
    return (
      <View className="flex-row flex-wrap">
        {tags.map((tag) => (
          <View
            key={tag.id}
            className="px-3 py-1 border border-neutral justify-center items-center bg-white rounded-[8px] mx-1 my-2"
          >
            <Text variant={TextVariantTypes.DEFAULT_14}>{t(`Tags.hashtags.${tag.name}`, tag.name)}</Text>
          </View>
        ))}
      </View>
    )
  }
  return (
    <View>
      <View className="flex-row justify-center items-center">
        <Text variant={TextVariantTypes.NEUTRAL_12}>{t('Tags.title')}</Text>
        <View className="border-inactive flex-1 border-0.5 h-0 mx-5" />
        <Text variant={TextVariantTypes.NEUTRAL_16}>{tags.length}</Text>
      </View>
      <View className="w-full flex-row flex-wrap">
        {tags.map((tag) => (
          <View
            key={tag.id}
            className="h-40px px-3 border-0.5 border-neutral justify-center items-center bg-white rounded-[8px] mx-1 my-2"
          >
            <Text>{t(`Tags.hashtags.${tag.name}`, tag.name)}</Text>
          </View>
        ))}
      </View>
    </View>
  )
}

export default TagsFeedView
