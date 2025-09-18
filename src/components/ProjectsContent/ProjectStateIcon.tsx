import { ProjectState } from '@config/model/project'
import { View } from 'react-native'
import { useMemo } from 'react'

export interface ProjectStateIcon {
  state: ProjectState
}

const ProjectStateIcon = ({ state }: ProjectStateIcon) => {
  const background = useMemo(() => {
    switch (state) {
      case ProjectState.CREATED:
      case ProjectState.ACTIVE:
        return 'bg-white'
      case ProjectState.FINISHED:
        return 'bg-green'
      case ProjectState.CANCELED:
        return 'bg-red'
      case ProjectState.ARCHIVED:
        return 'bg-brown'
      case ProjectState.ON_HOLD:
        return 'bg-gray-700'
      default:
        return ''
    }
  }, [state])

  const border = useMemo(() => {
    switch (state) {
      case ProjectState.CREATED:
        return 'border-4 border-mint'
      case ProjectState.ACTIVE:
        return 'border-4 border-green'
      default:
        return ''
    }
  }, [state])
  return (
    <View
      className={`${background} ${border} w-24px h-24px rounded-full`}
    ></View>
  )
}

export default ProjectStateIcon
