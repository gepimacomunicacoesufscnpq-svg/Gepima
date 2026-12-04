import { useEffect,useMemo,useState } from 'react'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Icon } from '../../components/ui/Icon'
import { MetricCard } from '../../components/ui/MetricCard'
import { PageHeader } from '../../components/ui/PageHeader'
import { loadStudentDiagnostics,submitStudentDiagnostic,type StudentDiagnosticBundle } from '../../services/domain/diagnostics.service'

export function StudentDiagnostics(){
 const [loading,setLoading]=useState(true)
 const [error,setError]=useState('')
 const [classId,setClassId]=useState<string|null>(null)
 const [bundles,setBundles]=useState<StudentDiagnosticBundle[]>([])
 const [active,setActive]=useState<'initial'|'final'>('initial')

 async function reload(){
  setLoading(true);setError('')
  try{
   const data=await loadStudentDiagnostics()
   setClassId(data.classId);setBundles(data.bundles)
   if(!data.bundles.some(b=>b.set.kind==='final'))setActive('initial')
  }catch(e){setError(e instanceof Error?e.message:'Não foi possível carregar os diagnósticos.')}
  finally{setLoading(false)}
 }
 useEffect(()=>{void reload()},[])

 const initial=bundles.find(b=>b.set.kind==='initial')||null
 const final=bundles.find(b=>b.set.kind==='final')||null
 const selected=active==='final'?final:initial

 return <><PageHeader eyebrow="Avaliação formativa" title="Diagnósticos" subtitle="O Diagnóstico Inicial e o Diagnóstico Final ficam na mesma página. O final só é disponibilizado após liberação docente."/>
  {error&&<div className="notice danger-note" role="alert" aria-live="assertive"><b>Erro:</b> {error}</div>}
  <div className="tabs" role="tablist" aria-label="Etapas do diagnóstico" onKeyDown={e=>{
   if(!final)return
   if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();setActive(v=>v==='initial'?'final':'initial')}
   if(e.key==='Home'){e.preventDefault();setActive('initial')}
   if(e.key==='End'){e.preventDefault();setActive('final')}
  }}>
   <button id="tab-diagnostic-initial" role="tab" aria-selected={active==='initial'} aria-controls="diagnostic-panel" tabIndex={active==='initial'?0:-1} className={`tab ${active==='initial'?'active':''}`} onClick={()=>setActive('initial')}>Diagnóstico Inicial {initial?.attempt?.status==='submitted'?'✓ concluído':''}</button>
   {final?<button id="tab-diagnostic-final" role="tab" aria-selected={active==='final'} aria-controls="diagnostic-panel" tabIndex={active==='final'?0:-1} className={`tab ${active==='final'?'active':''}`} onClick={()=>setActive('final')}>Diagnóstico Final {final.attempt?.status==='submitted'?'✓ concluído':''}</button>:<Badge tone="gray"><Icon name="lock"/> Diagnóstico Final bloqueado</Badge>}
  </div>
  {loading?<div className="lockbox"><div className="lockicon"><Icon name="diagnostics"/></div><h3>Carregando diagnósticos...</h3></div>
  :!classId?<div className="lockbox"><div className="lockicon"><Icon name="lock"/></div><h3>Turma não identificada</h3><p className="muted">Seu vínculo de turma precisa estar ativo para realizar o diagnóstico.</p></div>
  :selected?<div id="diagnostic-panel" role="tabpanel" aria-labelledby={active==='initial'?'tab-diagnostic-initial':'tab-diagnostic-final'}><DiagnosticQuiz bundle={selected} classId={classId} onSubmitted={reload}/></div>
  :<div className="lockbox"><div className="lockicon"><Icon name="lock"/></div><h3>Diagnóstico Final ainda não liberado</h3><p className="muted">Seu professor disponibilizará esta etapa no momento adequado.</p></div>}
 </>
}

function DiagnosticQuiz({bundle,classId,onSubmitted}:{bundle:StudentDiagnosticBundle;classId:string;onSubmitted:()=>Promise<void>}){
 const [answers,setAnswers]=useState<Record<string,string>>(bundle.selected)
 const [busy,setBusy]=useState(false)
 const [error,setError]=useState('')
 const submitted=bundle.attempt?.status==='submitted'
 const answered=Object.keys(answers).length
 const total=bundle.questions.length

 useEffect(()=>setAnswers(bundle.selected),[bundle.set.id,bundle.attempt?.updated_at])

 async function submit(){
  if(answered!==total)return
  setBusy(true);setError('')
  try{
   await submitStudentDiagnostic(bundle.set.id,classId,answers)
   await onSubmitted()
  }catch(e){setError(e instanceof Error?e.message:'Não foi possível enviar o diagnóstico.')}
  finally{setBusy(false)}
 }

 return <Card>
  <div className="row wrap"><div><div className="kicker">{bundle.set.kind==='initial'?'Etapa de entrada':'Etapa de saída'}</div><h3 style={{margin:'5px 0'}}>{bundle.set.title}</h3></div>{submitted?<Badge tone="green"><Icon name="check"/> Concluído • {Number(bundle.attempt?.score||0).toFixed(0)}%</Badge>:<Badge>{total} questões</Badge>}</div>
  {submitted&&<><div className="scorebox"><span>Resultado</span><strong>{Number(bundle.attempt?.score||0).toFixed(0)}%</strong><div>Revise abaixo suas respostas, o gabarito e o feedback por questão.</div></div><SkillMatrix rows={bundle.skills}/></>}
  {bundle.questions.map((item,i)=>{
   const review=bundle.review.find(r=>r.questionId===item.question.id)
   return <div className="quizitem" key={item.question.id}>
    <div className="qnum">Questão {i+1} • {review?.skillLabel||skillLabel(item.question.skill_code)}</div>
    <b id={`diagnostic-question-${item.question.id}`}>{item.question.prompt}</b>
    <div className="options" role="radiogroup" aria-labelledby={`diagnostic-question-${item.question.id}`}>{item.options.map((opt,idx)=>{
     let cls='option'
     if(submitted){if(opt.id===review?.correctOptionId)cls+=' correct';else if(opt.id===review?.selectedOptionId)cls+=' wrong'}
     else if(opt.id===answers[item.question.id])cls+=' selected'
     const selectedNow=opt.id===answers[item.question.id]
     const stateLabel=submitted
      ?opt.id===review?.correctOptionId?'Alternativa correta':opt.id===review?.selectedOptionId&&!review?.isCorrect?'Sua escolha, incorreta':''
      :selectedNow?'Selecionada':''
     return <button key={opt.id} role="radio" aria-checked={selectedNow} aria-label={`${String.fromCharCode(65+idx)}. ${opt.option_text}${stateLabel?`. ${stateLabel}`:''}`} className={cls} disabled={submitted||busy} onClick={()=>setAnswers(a=>({...a,[item.question.id]:opt.id}))}><b>{String.fromCharCode(65+idx)}.</b> {opt.option_text}{stateLabel&&<span className="option-state" aria-hidden="true">{stateLabel}</span>}</button>
    })}</div>
    {submitted&&review&&<div className="feedbackbox"><b>{review.isCorrect?'✓ Acerto':'✕ Revise este item'}</b><br/>Sua resposta: {review.selectedOptionText}<br/>Alternativa correta: {review.correctOptionText}<br/>{review.feedback}</div>}
   </div>
  })}
  {error&&<div className="notice danger-note" role="alert" aria-live="assertive"><b>Erro:</b> {error}</div>}
  {!submitted&&<Button disabled={answered!==total||busy} onClick={()=>void submit()}><Icon name="check"/> {busy?'Enviando...':'Enviar diagnóstico'}</Button>}
 </Card>
}

function SkillMatrix({rows}:{rows:StudentDiagnosticBundle['skills']}){
 return <Card className="section-gap"><div className="kicker">Matriz de habilidades</div><h3 style={{margin:'5px 0'}}>Desempenho por habilidade</h3><div className="grid4">{rows.map(r=><MetricCard key={r.code} icon={r.percentage===100?'check':'diagnostics'} label={r.label} value={`${r.percentage}%`} sub={`${r.correct}/${r.total} acerto(s)`}/>)}</div></Card>
}

function skillLabel(code:string){
 const map:Record<string,string>={vocativo:'Vocativo',pergunta:'Pergunta',ambiguidade:'Ambiguidade',enumeracao:'Enumeração',urgencia:'Urgência',contraste:'Contraste',condicao:'Condição',formalidade:'Formalidade',fala_citada:'Fala citada',clareza:'Clareza'}
 return map[code]||code
}
