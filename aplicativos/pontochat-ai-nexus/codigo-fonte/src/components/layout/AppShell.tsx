import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useEffect,useRef } from 'react'
import { Logo } from '../ui/Logo'
import { Icon } from '../ui/Icon'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { navByRole } from '../../data/navigation'
import { useLocalApp } from '../../app/LocalAppContext'
import { useAuth } from '../../app/AuthContext'
import type { Role } from '../../types/auth'

export function AppShell({role}:{role:Role}){
 const {logout}=useLocalApp()
 const {currentUser}=useAuth()
 const navigate=useNavigate()
 const location=useLocation()
 const contentRef=useRef<HTMLDivElement>(null)
 useEffect(()=>{contentRef.current?.focus({preventScroll:true})},[location.pathname,location.search])
 if(!currentUser)return null
 const nav=navByRole[role]
 const label=role==='student'?'Aluno':role==='teacher'?'Professor':'Administrador'
 const roleTitle=role==='student'?'ALUNO':role==='teacher'?'PROFESSOR':'ADMINISTRADOR'
 return <><a className="skip-link" href="#main-content">Pular para o conteúdo principal</a><div className="shell">
  <aside className="sidebar" aria-label="Navegação principal">
   <div className="brand"><Logo variant="horizontal" size={56}/></div>
   <div className="usercard"><b>{currentUser.name}</b><span>{label}</span></div>
   <nav className="nav" aria-label={`Menu ${label}`}>{nav.map(i=><NavLink key={i.id} to={i.path} className={({isActive})=>`navbtn ${isActive?'active':''}`}><Icon name={i.icon}/><span>{i.label}</span></NavLink>)}</nav>
   <div className="side-foot"><Button variant="light" onClick={()=>{void logout().finally(()=>navigate('/',{replace:true}))}}><Icon name="logout"/> Sair</Button></div>
  </aside>
  <main className="main" aria-label="Conteúdo do PontoChat">
   <header className="topbar" aria-label="Cabeçalho da aplicação"><div><div className="kicker">{roleTitle}</div><h2>Pontochat.ai</h2></div><Badge><Icon name="user"/> {currentUser.name}</Badge></header>
   <nav className="mobile-nav" aria-label={`Menu móvel ${label}`}>{nav.map(i=><NavLink key={i.id} to={i.path} className={({isActive})=>`navbtn ${isActive?'active':''}`}><Icon name={i.icon}/>{i.label}</NavLink>)}</nav>
   <div id="main-content" className="content" tabIndex={-1} ref={contentRef}><Outlet/></div>
  </main>
  <div className="toast show" role="status" aria-live="polite">Bem-vindo(a), {currentUser.name}.</div>
 </div></>
}
