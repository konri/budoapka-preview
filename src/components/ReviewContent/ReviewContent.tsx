import { ProjectDTO } from '@/apollo/queries/projects.schema'
import { useUserStore } from '@store/user'
import { UserRole } from '@config/model/userRole'
import ReviewContentForClient from '@components/ReviewContent/ReviewContentForClient'
import ReviewContentForOwner from '@components/ReviewContent/ReviewContentForOwner'

interface FileContentProps {
  projects: ProjectDTO[]
}

const ReviewContent = ({ projects }: FileContentProps) => {
  const { role } = useUserStore((state) => state)

  if (role === UserRole.CLIENT) {
    return <ReviewContentForClient projects={projects} />
  }

  return <ReviewContentForOwner projects={projects} />
}

export default ReviewContent
