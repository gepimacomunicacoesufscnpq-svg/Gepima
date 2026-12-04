import type { IconName } from '../components/ui/Icon'
import type { Role } from '../types/auth'
export interface NavItem{id:string;label:string;path:string;icon:IconName}
export const navByRole:Record<Role,NavItem[]>={
 student:[
  {id:'home',label:'Início',path:'/student/home',icon:'home'},
  {id:'diagnostics',label:'Diagnósticos',path:'/student/diagnostics',icon:'diagnostics'},
  {id:'simulator',label:'Simulador',path:'/student/simulator',icon:'message'},
  {id:'conversations',label:'Conversas',path:'/student/conversations',icon:'users'},
  {id:'nina',label:'Nina IA',path:'/student/nina',icon:'bot'},
  {id:'pontocast',label:'PontoCast',path:'/student/pontocast',icon:'play'},
  {id:'bank',label:'Banco de exemplos',path:'/student/bank',icon:'library'},
  {id:'create',label:'Criar',path:'/student/create',icon:'pen'},
  {id:'evaluate',label:'Avalie o PontoChat',path:'/student/evaluate',icon:'star'}
 ],
 teacher:[
  {id:'home',label:'Dashboard',path:'/teacher/home',icon:'home'},
  {id:'classes',label:'Turmas',path:'/teacher/classes',icon:'users'},
  {id:'conversations',label:'Conversas',path:'/teacher/conversations',icon:'message'},
  {id:'diagnostics',label:'Diagnósticos / Resultados',path:'/teacher/diagnostics',icon:'diagnostics'},
  {id:'pontocast',label:'PontoCast',path:'/teacher/pontocast',icon:'play'},
  {id:'scenarios',label:'Cenários',path:'/teacher/scenarios',icon:'message'},
  {id:'evaluations',label:'Avaliações',path:'/teacher/evaluations',icon:'star'}
 ],
 admin:[
  {id:'home',label:'Dashboard',path:'/admin/home',icon:'home'},
  {id:'users',label:'Usuários',path:'/admin/users',icon:'users'},
  {id:'classes',label:'Turmas',path:'/admin/classes',icon:'cap'},
  {id:'conversations',label:'Conversas',path:'/admin/conversations',icon:'message'},
  {id:'diagnostics',label:'Diagnósticos',path:'/admin/diagnostics',icon:'diagnostics'},
  {id:'pontocast',label:'PontoCast',path:'/admin/pontocast',icon:'play'},
  {id:'scenarios',label:'Cenários',path:'/admin/scenarios',icon:'message'},
  {id:'reports',label:'Relatórios',path:'/admin/reports',icon:'chart'},
  {id:'settings',label:'Configurações',path:'/admin/settings',icon:'settings'}
 ]
}
