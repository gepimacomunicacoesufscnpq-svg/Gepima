export type Role = 'student' | 'teacher' | 'admin'

export interface User {
  id:string
  name:string
  email:string
  password?:string
  role:Role
  classId:string|null
  active:boolean
}

export interface AppProfile {
  id:string
  full_name:string
  role:Role
  active:boolean
  created_at?:string
  updated_at?:string
}

export interface AuthUserView {
  id:string
  email:string
  name:string
  role:Role
  active:boolean
  classId:null
}
