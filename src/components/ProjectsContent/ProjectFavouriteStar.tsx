import { Pressable } from 'react-native'
import { useCallback, useEffect, useState } from 'react'
import FavouriteIcon from '@assets/icons/favourite.svg'
import UnFavouriteIcon from '@assets/icons/unfavourite.svg'
export interface ProjectFavouriteStar {
  state: boolean
  onToggleFavourite: () => void
}

const ProjectFavoriteStar = ({
  state,
  onToggleFavourite,
}: ProjectFavouriteStar) => {
  const [favourite, setFavourite] = useState(state)
  const favouriteToggle = useCallback(() => {
    setFavourite(!favourite)
    onToggleFavourite()
  }, [favourite])

  useEffect(() => {
    setFavourite(state)
  }, [state])
  return (
    <Pressable className="w-20px h-20px" onPress={favouriteToggle}>
      {favourite && <FavouriteIcon width={20} height={20} />}
      {!favourite && <UnFavouriteIcon width={20} height={20} />}
    </Pressable>
  )
}

export default ProjectFavoriteStar
