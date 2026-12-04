export function Logo({dark=false,size=54,variant='icon'}:{dark?:boolean;size?:number;variant?:'icon'|'horizontal'}){
 if(variant==='horizontal'){
  return <img className="logo-mark" style={{width:'auto',height:size,maxWidth:'100%'}} src={dark?'/brand/logo-horizontal.svg':'/brand/logo-dark.svg'} alt="Pontochat.ai — Pontuação, textualidade e comunicação digital"/>
 }
 return <img className="logo-mark" style={{width:size,height:size}} src="/brand/app-icon.svg" alt="Pontochat.ai"/>
}
