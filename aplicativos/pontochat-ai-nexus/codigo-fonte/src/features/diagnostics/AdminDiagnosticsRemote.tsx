import { useEffect,useState } from 'react'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Icon } from '../../components/ui/Icon'
import { PageHeader } from '../../components/ui/PageHeader'
import { loadAdminDiagnosticContent,setFinalRelease } from '../../services/domain/diagnostics.service'
import type { DbClass } from '../../types/domain'

type AdminData=Awaited<ReturnType<typeof loadAdminDiagnosticContent>>

export function AdminDiagnosticsRemote(){
 const [data,setData]=useState<AdminData|null>(null)
 const [loading,setLoading]=useState(true)
 const [error,setError]=useState('')
 async function reload(){setLoading(true);setError('');try{setData(await loadAdminDiagnosticContent())}catch(e){setError(e instanceof Error?e.message:'Não foi possível carregar os diagnósticos.')}finally{setLoading(false)}}
 useEffect(()=>{void reload()},[])
 if(loading)return <><PageHeader eyebrow="Administração pedagógica" title="Diagnósticos" subtitle="Visualização das questões e controle global de liberação do Diagnóstico Final."/><div className="lockbox"><h3>Carregando...</h3></div></>
 if(!data)return <div className="notice danger-note">{error}</div>
 const initial=data.content.find(x=>x.set.kind==='initial')
 const final=data.content.find(x=>x.set.kind==='final')
 return <><PageHeader eyebrow="Administração pedagógica" title="Diagnósticos" subtitle="Visualização das questões e controle global de liberação do Diagnóstico Final."/>
 {error&&<div className="notice danger-note" role="alert" aria-live="assertive"><b>Erro:</b> {error}</div>}
 <div className="grid2"><ContentCard title="Diagnóstico Inicial" content={initial}/><ContentCard title="Diagnóstico Final" content={final}/></div>
 <Card className="section-gap"><div className="kicker">Matriz de habilidades</div><h3 style={{margin:'5px 0'}}>10 habilidades equivalentes no Inicial e no Final</h3><div className="row wrap">{data.skills.map(s=><Badge key={s.code}>{s.sort_order}. {s.label}</Badge>)}</div></Card>
 <Card className="section-gap"><h3>Liberação por turma</h3>{data.classes.map(c=><ReleaseRow key={c.id} c={c} data={data} reload={reload}/>)}</Card>
 </>
}

function ContentCard({title,content}:{title:string;content:AdminData['content'][number]|undefined}){
 return <Card><h3>{title}</h3>{content?.questions.map((q,i)=><div className="quizitem compact-quiz" key={q.question.id}><b>{i+1}. {q.question.prompt}</b><p className="small muted">{q.question.skill_code} • {q.options.length} alternativas</p></div>)}</Card>
}

function ReleaseRow({c,data,reload}:{c:DbClass;data:AdminData;reload:()=>Promise<void>}){
 const [busy,setBusy]=useState(false)
 const final=data.sets.find(s=>s.kind==='final')
 if(!final)return null
 const release=data.releases.find(r=>r.class_id===c.id&&r.diagnostic_set_id===final.id)
 const active=Boolean(release?.active)
 async function toggle(){setBusy(true);try{await setFinalRelease(c.id,final!.id,!active);await reload()}finally{setBusy(false)}}
 return <div className="class-release-row"><div><b>{c.name}</b><div className="small muted">{active?'Diagnóstico Final disponível':'Diagnóstico Final bloqueado'}</div></div><Button disabled={busy} variant={active?'light':'primary'} onClick={()=>void toggle()}><Icon name={active?'lock':'unlock'}/> {busy?'Atualizando...':active?'Bloquear diagnóstico final':'Liberar diagnóstico final'}</Button></div>
}
