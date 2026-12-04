import type { PropsWithChildren } from 'react'
import { Icon } from './Icon'

type NoticeTone='info'|'success'|'danger'

const map={
 info:{label:'Informação',icon:'diagnostics' as const,className:'info-note'},
 success:{label:'Sucesso',icon:'check' as const,className:'success-note'},
 danger:{label:'Erro',icon:'x' as const,className:'danger-note'}
}

export function Notice({tone='info',children,live=false,className=''}:PropsWithChildren<{tone?:NoticeTone;live?:boolean;className?:string}>){
 const cfg=map[tone]
 return <div
  className={`notice accessible-notice ${cfg.className} ${className}`}
  role={tone==='danger'?'alert':live?'status':undefined}
  aria-live={tone==='danger'?'assertive':live?'polite':undefined}
 >
  <span className="notice-marker" aria-hidden="true"><Icon name={cfg.icon}/></span>
  <span className="notice-content"><span className="sr-only">{cfg.label}: </span>{children}</span>
 </div>
}
