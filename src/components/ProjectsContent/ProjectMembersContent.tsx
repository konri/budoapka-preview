import { useMutation, useQuery } from '@apollo/client'
import ProjectMembers from '@components/ProjectsContent/ProjectMembers'
import { ProjectState } from '@config/model/project'
import { useUserStore } from '@store/user'
import { Spinner } from '@ui-kitten/components'
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'
import Toast from 'react-native-toast-message'

import {
  ColabUserDTO,
  GET_PROJECT_BY_ID,
  GetMyColabProjectByIdResponse,
  ProjectDTO,
  UPDATE_PROJECT,
} from '@/apollo/queries/projects.schema'
import { useDebounce } from '@/services/useDebounce'

interface ProjectItemProps {
  projectId: string
}

const ProjectMemberContent = ({ projectId }: ProjectItemProps) => {
  const userId = useUserStore((state) => state.id)
  const initialRender = useRef(true)

  const {
    data,
    error,
    loading: loadingProject,
    refetch,
  } = useQuery<GetMyColabProjectByIdResponse>(GET_PROJECT_BY_ID, {
    variables: {
      id: projectId,
    },
  })
  const project = useMemo(() => data?.getMyColabProjectById, [data])
  const isEditable = useMemo(() => {
    console.log('project', project)
    return project?.company?.companyOwner?.id === userId
  }, [project])
  const [loading, setLoading] = useState(false)
  const [updateProjectRequest] = useMutation(UPDATE_PROJECT)
  const [clients, setClients] = useState<ColabUserDTO[]>([])
  const [cooperators, setCooperators] = useState<ColabUserDTO[]>([])
  const [otherCompanyOwners, setOtherCompanyOwners] = useState<ColabUserDTO[]>([])

  useEffect(() => {
    if (project) {
      setClients(project.clients)
      setCooperators(project.cooperators)
      setOtherCompanyOwners(project.otherCompanyOwners)
    }
  }, [project])

  const updateProject = useCallback(() => {
    if (initialRender.current) {
      initialRender.current = false
      return
    }

    setLoading(true)
    if (!project) {
      Toast.show({
        type: 'error',
        text1: 'Project not found',
        position: 'bottom',
      })
      setLoading(false)
      return
    }
    updateProjectRequest({
      variables: {
        id: project.id,
        name: project.name,
        color: project?.color,
        address: project?.address,
        city: project.city,
        state: project?.state,
        clients: clients.map((item) => item.id),
        cooperators: cooperators.map((item) => item.id),
        otherCompanyOwners: otherCompanyOwners.map((item) => item.id),
      },
    })
      .then(() => {
        Toast.show({
          type: 'success',
          text1: t('Projects.updateSuccess', { name }),
          position: 'bottom',
        })
      })
      .catch((error) => {
        console.error(JSON.stringify(error))
        Toast.show({
          type: 'error',
          text1: t('Projects.updateError', { name }),
          position: 'bottom',
        })
      })
      .finally(() => setLoading(false))
  }, [project, clients, cooperators, otherCompanyOwners])

  const debouncedUpdateProject = useDebounce(updateProject, 1000)

  useEffect(() => {
    debouncedUpdateProject()
  }, [clients, cooperators, otherCompanyOwners])

  const { t } = useTranslation()

  return (
    <View className="mb-4 w-full px-2">
      {(loading || loadingProject) && (
        <View className="flex-1 items-center justify-center">
          <Spinner status="warning" size="giant" />
        </View>
      )}
      <ProjectMembers
        isEditable={isEditable}
        isBackground={false}
        isTask={false}
        clients={clients}
        setClients={setClients}
        cooperators={cooperators}
        setCooperators={setCooperators}
        otherCompanyOwners={otherCompanyOwners}
        setOtherCompanyOwners={setOtherCompanyOwners}
      />
    </View>
  )
}

export default ProjectMemberContent
