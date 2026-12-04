import { createFileRoute } from '@tanstack/react-router'
import { RoleGuard } from '../app/guards/RoleGuard'
import { AdminLayout } from '../layouts/AdminLayout'

export const Route = createFileRoute('/admin')({
  component: AdminRouteLayout,
})

function AdminRouteLayout(){
  return <RoleGuard allow={['admin']}><AdminLayout/></RoleGuard>
}
