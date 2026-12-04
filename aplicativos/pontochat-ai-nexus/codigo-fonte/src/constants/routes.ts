import type { Role } from '../types/auth'

export const roleHome:Record<Role,string>={
  student:'/student/home',
  teacher:'/teacher/home',
  admin:'/admin/home',
}
