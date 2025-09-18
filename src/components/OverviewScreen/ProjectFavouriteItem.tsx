import ProjectDetailsModal from '@components/ProjectsContent/ProjectDetailsModal'
import ProjectItem from '@components/ProjectsContent/ProjectItem'
import React, { useMemo } from 'react'
import { Pressable, View } from 'react-native'

import { ProjectDTO } from '@/apollo/queries/projects.schema'

interface ProjectFavouriteItem extends ProjectDTO {
  refetch: () => void
}

const ProjectFavouriteItem = (props: ProjectFavouriteItem) => {
  const { refetch } = props
  const [open, setOpen] = React.useState(false)

  return (
    <>
      <Pressable onPress={() => setOpen(true)}>
        <ProjectItem project={props} customGoToProject={() => setOpen(true)} disableFav/>
      </Pressable>
      <ProjectDetailsModal open={open} close={() => setOpen(false)} refetch={refetch} {...props} />
    </>
  )
}

export default ProjectFavouriteItem
