import React from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'


import FiltersProvider from '@components/Filters/FiltersProvider'
import ProjectsContent from '@components/ProjectsContent/ProjectsContent'
import { View } from 'react-native'

const Projects = () => {
  return (
    <FiltersProvider>
      <View className="flex-1 w-full" >
        <ProjectsContent />
      </View>
    </FiltersProvider>
  )
}

export default Projects
