import { View } from 'react-native'
import { useMemo } from 'react'
import { TaskState } from '@config/model/taskState'

export interface TaskStateIconProps {
  state: TaskState
}

const TaskStateIcon = ({ state }: TaskStateIconProps) => {
  const background = useMemo(() => {
    switch (state) {
      case TaskState.IN_PROGRESS:
        return 'bg-white'
      case TaskState.TO_DO:
        return 'bg-mint'
      case TaskState.COMPLETED:
        return 'bg-green'
      case TaskState.PENDING:
        return 'bg-purple'
      case TaskState.ON_HOLD:
        return 'bg-gray-700'
      case TaskState.CANCELLED:
        return 'bg-red'
      case TaskState.DEFERRED:
        return 'bg-brown'
      default:
        return ''
    }
  }, [state])

  const border = useMemo(() => {
    switch (state) {
      case TaskState.IN_PROGRESS:
        return 'border-4 border-green'
      default:
        return ''
    }
  }, [state])
  return (
    <View
      className={`${background} ${border} w-32px h-32px rounded-full`}
    ></View>
  )
}

export default TaskStateIcon
