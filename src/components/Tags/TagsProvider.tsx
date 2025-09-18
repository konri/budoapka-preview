import React, { Dispatch, SetStateAction, useCallback, useEffect } from 'react'
import { createContext, memo, useContext, useState } from 'react'
import { useMutation, useQuery } from '@apollo/client'
import {
  CREATE_TAG,
  GET_TAGS,
  GetTagsQueryResponse,
  TagDTO,
} from '@/apollo/queries/tags.scehma'

type TagsContextType = {
  tags: TagDTO[]
  loadingTags: boolean
  savingCustomTagLoading: boolean
  setSelectedProjectId: Dispatch<SetStateAction<string>>
  saveNewTag: (name: string) => Promise<void>
  toggleSelectTag: (id: string) => void
  selectedTags: TagDTO[]
  clearSelectedTags: () => void
}

const TagsContext = createContext<TagsContextType>({
  tags: [],
  loadingTags: false,
  savingCustomTagLoading: false,
  setSelectedProjectId: () => {
    throw new Error('setSelectedProjectId() not implemented')
  },
  saveNewTag: () => {
    throw new Error('saveNewTag() not implemented')
  },
  selectedTags: [],
  clearSelectedTags: () => {
    throw new Error('clearSelectedTags() not implemented')
  },
  toggleSelectTag: () => {
    throw new Error('toggleSelectTag() not implemented')
  },
})

const TagsProvider = memo(({ children }: { children: React.ReactNode }) => {
  const [selectedProjectId, setSelectedProjectId] = useState<string>('')
  const [createTag] = useMutation(CREATE_TAG, {})
  const [selectedTags, setSelectedTags] = useState<TagDTO[]>([])
  const [savingCustomTagLoading, setSavingCustomTagLoading] =
    useState<boolean>(false)
  const {
    data,
    loading: loadingTags,
    refetch,
  } = useQuery<GetTagsQueryResponse>(GET_TAGS, {
    fetchPolicy: 'no-cache',
    variables: {
      projectId: selectedProjectId,
    },
  })
  useEffect(() => {
    refetch()
  }, [selectedProjectId])

  const saveNewTag = useCallback(
    (name: string) => {
      setSavingCustomTagLoading(true)
      return createTag({
        variables: {
          projectId: selectedProjectId,
          name: name,
        },
      }).then(() => {
        setSavingCustomTagLoading(false)
        refetch()
      })
    },
    [selectedProjectId],
  )

  const toggleSelectTag = useCallback(
    (selectedTagId: string) => {
      const findSelectedTag = selectedTags.find(
        (tag) => tag.id === selectedTagId,
      )
      if (findSelectedTag) {
        setSelectedTags((prevTags) =>
          prevTags.filter((tag) => tag.id !== selectedTagId),
        )
      } else {
        const foundTag = data?.getTags.find((tag) => tag.id === selectedTagId)
        if (foundTag) {
          setSelectedTags((prevTags) => [...prevTags, foundTag])
        }
      }
    },
    [selectedTags, data?.getTags],
  )

  const clearSelectedTags = useCallback(() => {
    setSelectedTags([])
  }, [])
  return (
    <TagsContext.Provider
      value={{
        setSelectedProjectId,
        tags: data?.getTags || [],
        loadingTags,
        saveNewTag,
        selectedTags,
        clearSelectedTags,
        toggleSelectTag,
        savingCustomTagLoading,
      }}
    >
      {children}
    </TagsContext.Provider>
  )
})

export const useTagsDataContext = () => {
  const {
    setSelectedProjectId,
    tags,
    loadingTags: loading,
  } = useContext(TagsContext)
  return { setSelectedProjectId, tags, loading }
}

export const useTagsContext = () => {
  const {
    saveNewTag,
    selectedTags,
    clearSelectedTags,
    toggleSelectTag,
    savingCustomTagLoading,
  } = useContext(TagsContext)
  return {
    saveNewTag,
    selectedTags,
    clearSelectedTags,
    toggleSelectTag,
    savingCustomTagLoading,
  }
}

export default TagsProvider
