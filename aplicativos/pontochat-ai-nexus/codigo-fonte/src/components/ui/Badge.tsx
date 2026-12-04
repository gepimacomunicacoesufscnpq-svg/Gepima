import type { PropsWithChildren } from 'react'
export function Badge({tone='purple',children,className=''}:{tone?:'purple'|'gray'|'green'|'orange'|'red';className?:string}&PropsWithChildren){return <span className={`badge ${tone==='purple'?'':tone} ${className}`}>{children}</span>}
