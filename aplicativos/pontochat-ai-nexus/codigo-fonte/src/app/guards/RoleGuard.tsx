import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { roleHome } from '../../constants/routes'
import type { Role } from '../../types/auth'
import { useAuth } from '../providers/AuthProvider'

export function RoleGuard({allow,children}:{allow:Role[];children:ReactNode}){
 const {currentUser,loading}=useAuth()
 if(loading)return null
 if(!currentUser)return <Navigate to="/" replace/>
 if(!allow.includes(currentUser.role))return <Navigate to={roleHome[currentUser.role]} replace/>
 return <>{children}</>
}
