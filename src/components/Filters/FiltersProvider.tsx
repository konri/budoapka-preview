import React, { useCallback } from 'react'
import { createContext, memo, useContext, useState } from 'react'
import { ProjectState } from '@config/model/project'
import { TaskState } from '@config/model/taskState'
import {UserDto} from "@/apollo/shared/model";

export enum FileType {
  IMAGE = 'IMAGE',
  PDF = 'PDF',
  VIDEO = 'VIDEO',
  OTHER = 'OTHER',
}

type FiltersContextType = {
  search: string
  creationDate: Date[]
  dueDate: Date[]
  selectedTags: string[]
  fileType: FileType | undefined
  taskStatus: TaskState | undefined
  taskAssignee: UserDto[]
  color: string | undefined
  onlyMyProject: boolean | undefined
  projectStatus: ProjectState | undefined
  city: string | undefined
  hasFiles: boolean | undefined

  setCity: (city: string | undefined) => void
  setHasFiles: (hasFiles: boolean) => void
  setSearch: (search: string) => void
  setProjectStatus: (state: ProjectState | undefined) => void
  setCreationDate: (creationDate: Date[]) => void
  setDueDate: (creationDate: Date[]) => void
  toggleSelectTag: (selectedId: string) => void
  setFileType: (fileType: FileType) => void
  setTaskStatus: (taskProgress: TaskState) => void
  setTaskAssignee: (assigneeId: UserDto[]) => void
  setColor: (color: string) => void
  setOnlyMyProject: (value: boolean | undefined) => void
  clearFilter: () => void
}

const FiltersContext = createContext<FiltersContextType>({
  search: '',
  creationDate: [],
  dueDate: [],
  selectedTags: [],
  fileType: undefined,
  taskStatus: undefined,
  taskAssignee: [],
  color: undefined,
  onlyMyProject: undefined,
  projectStatus: undefined,
  city: undefined,
  hasFiles: undefined,

  setHasFiles: () => {
    throw new Error('setHasFiles() not implemented')
  },
  setCity: () => {
    throw new Error('setCity() not implemented')
  },
  setProjectStatus: () => {
    throw new Error('setProjectStatus() not implemented')
  },
  setOnlyMyProject: () => {
    throw new Error('setOnlyMyProject() not implemented')
  },
  setColor: () => {
    throw new Error('setColor() not implemented')
  },
  setSearch: () => {
    throw new Error('setSearch() not implemented')
  },
  setCreationDate: () => {
    throw new Error('setCreationDate() not implemented')
  },
  setDueDate: () => {
    throw new Error('setDueDate() not implemented')
  },
  toggleSelectTag: () => {
    throw new Error('toggleSelectTag() not implemented')
  },
  setFileType: () => {
    throw new Error('setFileType() not implemented')
  },
  setTaskStatus: () => {
    throw new Error('setTaskStatus() not implemented')
  },
  setTaskAssignee: () => {
    throw new Error('toggleTaskAssignee() not implemented')
  },
  clearFilter: () => {
    throw new Error('clearFilter() not implemented')
  },
})

const FiltersProvider = memo(({ children }: { children: React.ReactNode }) => {
  const [search, setSearch] = useState<string>('')
  const [creationDate, setCreationDateState] = useState<Date[]>([])
  const [dueDate, setDueDateState] = useState<Date[]>([])
  const [fileType, setFileType] = useState<FileType | undefined>(undefined)
  const [taskStatus, setTaskStatus] = useState<TaskState | undefined>(undefined)
  const [taskAssignee, setTaskAssignee] = useState<UserDto[]>([])
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [color, setColor] = useState<string | undefined>(undefined)
  const [onlyMyProject, setOnlyMyProject] = useState<boolean | undefined>(
    undefined,
  )
  const [projectStatus, setProjectStatus] = useState<ProjectState | undefined>(
    undefined,
  )
  const [city, setCity] = useState<string | undefined>(undefined)
  const [hasFiles, setHasFiles] = useState<boolean | undefined>(undefined)

  const toggleSelectTag = useCallback(
    (selectedTagId: string) => {
      if (selectedTags.includes(selectedTagId)) {
        setSelectedTags((prevTags) =>
          prevTags.filter((tagId) => tagId !== selectedTagId),
        )
      } else {
        setSelectedTags((prevTags) => [...prevTags, selectedTagId])
      }
    },
    [selectedTags],
  )

  const setCreationDate = useCallback((selectedDate: Date[]) => {
    console.log('selectedDate', JSON.stringify(selectedDate))
    let start: Date
    let end: Date
    if (selectedDate.length === 1) {
      start = new Date(selectedDate[0])
      end = new Date(selectedDate[0])
      console.log('selectedDate == 1', start, end)
    }
    if (selectedDate.length === 2) {
      start = selectedDate[0]
      end = selectedDate[1]
    }
    if (selectedDate.length === 0) {
      setCreationDateState([])
      return
    }
    if (start && end) {
      start.setHours(0, 0, 0, 0)
      end.setHours(23, 59, 59, 0)
      console.log('selectedDate setter', start, end)
      setCreationDateState([start, end])
    }
  }, [])

  const setDueDate = useCallback((selectedDate: Date[]) => {
    let start: Date
    let end: Date
    if (selectedDate.length === 1) {
      start = new Date(selectedDate[0])
      end = new Date(selectedDate[0])
    }
    if (selectedDate.length === 2) {
      start = selectedDate[0]
      end = selectedDate[1]
    }
    if (selectedDate.length === 0) {
      setDueDateState([])
      return
    }

    if (start && end) {
      start.setHours(0, 0, 0, 0)
      end.setHours(23, 59, 59, 0)
      setDueDateState([start, end])
    }
  }, [])

  const clearFilter = useCallback(() => {
    setSelectedTags([])
    setCreationDateState([])
    setDueDateState([])
    setFileType(undefined)
    setTaskStatus(undefined)
    setTaskAssignee([])
    setColor(undefined)
    setOnlyMyProject(undefined)
    setProjectStatus(undefined)
    setCity(undefined)
    setHasFiles(undefined)
    setSearch('')
  }, [])

  return (
    <FiltersContext.Provider
      value={{
        search,
        setSearch,
        creationDate,
        dueDate,
        fileType,
        taskStatus,
        taskAssignee,
        selectedTags,
        color,
        setFileType,
        setTaskStatus,
        toggleSelectTag,
        setTaskAssignee,
        setCreationDate,
        setDueDate,
        clearFilter,
        onlyMyProject,
        setOnlyMyProject,
        setColor,
        projectStatus,
        setProjectStatus,
        city,
        setCity,
        hasFiles,
        setHasFiles,
      }}
    >
      {children}
    </FiltersContext.Provider>
  )
})

export const useFilterContext = () => {
  const {
    search,
    creationDate,
    dueDate,
    fileType,
    taskStatus,
    taskAssignee,
    selectedTags,
    setSearch,
    setFileType,
    setTaskStatus,
    toggleSelectTag,
    setTaskAssignee,
    setCreationDate,
    setDueDate,
    color,
    setColor,
    onlyMyProject,
    setOnlyMyProject,
    projectStatus,
    setProjectStatus,
    city,
    setCity,
    hasFiles,
    setHasFiles,
    clearFilter,
  } = useContext(FiltersContext)
  return {
    creationDate,
    search,
    setSearch,
    dueDate,
    fileType,
    taskStatus,
    taskAssignee,
    selectedTags,
    setFileType,
    setTaskStatus,
    toggleSelectTag,
    setTaskAssignee,
    setCreationDate,
    setDueDate,
    color,
    setColor,
    onlyMyProject,
    setOnlyMyProject,
    projectStatus,
    setProjectStatus,
    city,
    setCity,
    hasFiles,
    setHasFiles,
    clearFilter,
  }
}

export default FiltersProvider
