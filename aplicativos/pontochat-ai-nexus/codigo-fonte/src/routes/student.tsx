import { createFileRoute } from '@tanstack/react-router'
import { RoleGuard } from '../app/guards/RoleGuard'
import { StudentLayout } from '../layouts/StudentLayout'

export const Route = createFileRoute('/student')({
  component: StudentRouteLayout,
})

function StudentRouteLayout(){
  return <RoleGuard allow={['student']}><StudentLayout/></RoleGuard>
}
