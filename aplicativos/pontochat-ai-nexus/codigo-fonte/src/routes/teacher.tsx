import { createFileRoute } from '@tanstack/react-router'
import { RoleGuard } from '../app/guards/RoleGuard'
import { TeacherLayout } from '../layouts/TeacherLayout'

export const Route = createFileRoute('/teacher')({
  component: TeacherRouteLayout,
})

function TeacherRouteLayout(){
  return <RoleGuard allow={['teacher']}><TeacherLayout/></RoleGuard>
}
