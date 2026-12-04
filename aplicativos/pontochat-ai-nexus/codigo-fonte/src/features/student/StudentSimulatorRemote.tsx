import { useEffect,useState } from 'react'
import { useNavigate,useSearchParams } from 'react-router-dom'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Icon } from '../../components/ui/Icon'
import { Textarea } from '../../components/ui/Input'
import { PageHeader } from '../../components/ui/PageHeader'
import { askNina } from '../../services/domain/nina.service'
import {
 completeSimulatorAttempt,getOwnSimulatorClass,justifySimulatorAttempt,
 listPublishedSimulatorScenarios,loadLatestOwnSimulatorAttempt,
 reviseSimulatorAttempt,startSimulatorAttempt
} from '../../services/domain/simulator.service'
import type { DbScenario,DbSimulatorAttempt,DbVideo } from '../../types/domain'
import { listVisibleVideos } from '../../services/domain/videos.service'
import { recordLearningTransition } from '../../services/domain/learningLinks.service'
import { getAiRuntimePolicy,getMyPrivacyPreferences,setMyAiOptOut } from '../../services/domain/governance.service'

const SKILL_LABELS:Record<string,string>={
 vocativo:'Vocativo',pergunta:'Pergunta',ambiguidade:'Ambiguidade',
 enumeracao:'Enumeração',urgencia:'Urgência',contraste:'Contraste',
 condicao:'Condição',formalidade:'Formalidade',fala_citada:'Fala citada',clareza:'Clareza'
}

export function StudentSimulatorRemote(){
 const navigate=useNavigate()
 const [searchParams,setSearchParams]=useSearchParams()
 const skillFilter=searchParams.get('skill')
 const sourceVideo=searchParams.get('sourceVideo')
 const [scenarios,setScenarios]=useState<DbScenario[]>([])
 const [videos,setVideos]=useState<DbVideo[]>([])
 const [classId,setClassId]=useState<string|null>(null)
 const [index,setIndex]=useState(0)
 const [attempt,setAttempt]=useState<DbSimulatorAttempt|null>(null)
 const [draft1,setDraft1]=useState('')
 const [draft2,setDraft2]=useState('')
 const [justification,setJustification]=useState('')
 const [loading,setLoading]=useState(true)
 const [busy,setBusy]=useState(false)
 const [error,setError]=useState('')
 const [aiOptOut,setAiOptOutState]=useState(false)
 const [providerAllowed,setProviderAllowed]=useState<boolean|null>(null)

 const scenario=scenarios[index]||null

 async function loadBase(){
  setLoading(true);setError('')
  try{
   const [items,cid,videoRows]=await Promise.all([
    listPublishedSimulatorScenarios(),
    getOwnSimulatorClass(),
    listVisibleVideos()
   ])
   const filteredItems=skillFilter?items.filter(item=>item.skill_code===skillFilter):items
   setScenarios(filteredItems)
   setVideos(videoRows.filter(v=>v.published))
   setIndex(0)
   setClassId(cid)
  }catch(e){setError(e instanceof Error?e.message:'Não foi possível carregar o Simulador.')}
  finally{setLoading(false)}
 }

 useEffect(()=>{void loadBase()},[skillFilter])
 useEffect(()=>{
  getMyPrivacyPreferences().then(p=>setAiOptOutState(p.ai_opt_out)).catch(()=>{})
  getAiRuntimePolicy().then(p=>setProviderAllowed(p.provider_call_allowed)).catch(()=>{})
 },[])

 useEffect(()=>{
  let active=true
  async function loadAttempt(){
   if(!scenario||!classId){setAttempt(null);return}
   setError('')
   try{
    const row=await loadLatestOwnSimulatorAttempt(scenario.id,classId)
    if(!active)return
    setAttempt(row)
    setDraft1(row?.attempt_1||'')
    setDraft2(row?.attempt_2||'')
    setJustification(row?.justification||'')
   }catch(e){if(active)setError(e instanceof Error?e.message:'Não foi possível carregar a tentativa.')}
  }
  void loadAttempt()
  return()=>{active=false}
 },[scenario?.id,classId])

 async function toggleNoAi(){
  try{
   const p=await setMyAiOptOut(!aiOptOut)
   setAiOptOutState(p.ai_opt_out)
  }catch(e){setError(e instanceof Error?e.message:'Não foi possível alterar o modo sem IA.')}
 }

 if(loading)return <><PageHeader eyebrow="Ecossistema Nexo" title="Simulador de conversa" subtitle="Situações comunicativas fictícias para observar como a pontuação produz sentido."/><div className="lockbox"><h3>Carregando Simulador...</h3></div></>

 if(error&&!scenario)return <div className="notice danger-note">{error}</div>
 if(!scenario)return <><PageHeader eyebrow="Ecossistema Nexo" title="Simulador de conversa" subtitle="Situações comunicativas fictícias para observar como a pontuação produz sentido."/><div className="lockbox"><h3>Nenhum cenário publicado</h3></div></>
 if(!classId)return <div className="lockbox"><div className="lockicon"><Icon name="lock"/></div><h3>Turma não identificada</h3><p className="muted">O estudante precisa ter vínculo de turma ativo.</p></div>

 async function start(){
  if(!draft1.trim())return
  setBusy(true);setError('')
  try{
   const row=await startSimulatorAttempt(scenario.id,classId!,draft1)
   setAttempt(row)
   try{
    await askNina({
     mode:'DAR_PISTA',
     text:draft1,
     scenarioId:scenario.id,
     simulatorAttemptId:row.id,
     skill:scenario.skill_code
    })
    const refreshed=await loadLatestOwnSimulatorAttempt(scenario.id,classId!)
    if(refreshed)setAttempt(refreshed)
   }catch{
    // Fallback curado já foi persistido pela RPC; o fluxo pedagógico continua.
   }
  }catch(e){setError(e instanceof Error?e.message:'Não foi possível registrar a Tentativa 1.')}
  finally{setBusy(false)}
 }

 async function revise(){
  if(!attempt||!draft2.trim())return
  setBusy(true);setError('')
  try{setAttempt(await reviseSimulatorAttempt(attempt.id,draft2))}
  catch(e){setError(e instanceof Error?e.message:'Não foi possível registrar a Tentativa 2.')}
  finally{setBusy(false)}
 }

 async function justify(){
  if(!attempt||!justification.trim())return
  setBusy(true);setError('')
  try{setAttempt(await justifySimulatorAttempt(attempt.id,justification))}
  catch(e){setError(e instanceof Error?e.message:'Não foi possível registrar a justificativa.')}
  finally{setBusy(false)}
 }

 async function compare(){
  if(!attempt)return
  setBusy(true);setError('')
  try{
   const completed=await completeSimulatorAttempt(attempt.id)
   setAttempt(completed)
   try{
    await askNina({
     mode:'COMPARAR',
     text:completed.attempt_1,
     attempt2:completed.attempt_2||'',
     justification:completed.justification||'',
     scenarioId:scenario.id,
     simulatorAttemptId:completed.id,
     skill:completed.skill_code_snapshot||scenario.skill_code
    })
    const refreshed=await loadLatestOwnSimulatorAttempt(scenario.id,classId!)
    if(refreshed)setAttempt(refreshed)
   }catch{
    // A comparação determinística do backend permanece disponível.
   }
  }
  catch(e){setError(e instanceof Error?e.message:'Não foi possível concluir a comparação.')}
  finally{setBusy(false)}
 }

 function resetForNewAttempt(){
  setAttempt(null);setDraft1('');setDraft2('');setJustification('');setError('')
 }

 const step=attempt?.status||'attempt_1'
 const comparison=(attempt?.comparison_json||{}) as Record<string,unknown>
 const skill=SKILL_LABELS[scenario.skill_code]||scenario.skill_code
 const relatedVideos=videos.filter(v=>v.published&&v.skill_code===scenario.skill_code)
 const taskHint=scenario.skill_code==='pergunta'
  ?'Reescreva a mensagem para deixar claro se a pessoa está perguntando, convidando, confirmando ou apenas informando.'
  :`Reescreva a mensagem usando pontuação e organização textual para trabalhar ${skill.toLowerCase()} com clareza.`
 const nextAction=!attempt
  ?'Leia a situação-problema e escreva sua primeira resposta. Não existe resposta pronta nesta etapa.'
  :attempt.status==='feedback'?'Leia a dica da Nina. Agora escreva sua resposta revisada; não apague a primeira.'
  :attempt.status==='revision'?'Compare mentalmente as duas versões e explique sua escolha de pontuação.'
  :attempt.status==='justification'?'Sua explicação foi registrada. Agora veja o antes e depois.'
  :attempt.status==='completed'?'Compare o antes e depois e leia o exemplo de reescrita.'
  :'Leia a situação-problema e escreva sua primeira resposta. Não existe resposta pronta nesta etapa.'

 async function reviewPontoCast(){
  try{
   await recordLearningTransition({
    direction:'simulator_to_pontocast',
    skillCode:scenario.skill_code,
    scenarioId:scenario.id
   })
  }catch{}
  navigate(`/student/pontocast?skill=${encodeURIComponent(scenario.skill_code)}&sourceScenario=${encodeURIComponent(scenario.id)}`)
 }

 return <><PageHeader eyebrow="Ecossistema Nexo" title="Simulador de conversa" subtitle="Entenda a situação → sua primeira resposta → dica da Nina → sua resposta revisada → explique sua escolha → antes e depois → exemplo de reescrita." right={<span className="nexo-palette">🎨 paleta Nexo ativa</span>}/>
  {skillFilter&&<div className="notice info-note"><b>Prática relacionada: {SKILL_LABELS[skillFilter]||skillFilter}</b><br/>{sourceVideo?'Você chegou aqui a partir de um vídeo do PontoCast. ':''}Os cenários estão filtrados pela mesma habilidade. <Button variant="light" onClick={()=>setSearchParams({})}>Ver todos os cenários</Button></div>}
  <div className="legacy-sim-layout">
   <section className="legacy-sim-card">
    <div className="legacy-sim-title"><div className="row wrap"><div><h2>Simulador de<br/>conversa</h2><p>Conversas fictícias inspiradas em apps de mensagens, sem marca real.</p></div>
     <select className="input scenario-select" aria-label="Selecionar situação comunicativa" value={index} onChange={e=>{setIndex(Number(e.target.value));setAttempt(null);setDraft1('');setDraft2('');setJustification('')}}>{scenarios.map((x,i)=><option key={x.id} value={i}>#{i+1} • {x.category}</option>)}</select>
    </div></div>
    <div className="phone-stage"><div className="phone-shell"><div className="phone-class"><b>2º ano B · {scenario.category}</b><span>ambiente pedagógico seguro</span></div><div className="phone-messages">
     <div className="msgrow out"><div className="chatmsg student"><div className="who">Aluno</div><span className="chatmsg-text">{scenario.noise_message||scenario.original_message}</span><span className="error-pill">⚠ situação-problema</span><span className="time">07:42 ✓✓</span></div></div>
     <div className="msgrow"><div className="chatmsg teacher"><div className="who nina-who">Professor</div><span className="chatmsg-text">{scenario.dialogue_text||scenario.teacher_reply}</span><span className="time">07:43</span></div></div>
     <div className="mission-card">
      <b>⚠ Situação-problema</b><p>A mensagem acima, do jeito que está pontuada, pode gerar dúvida sobre a intenção de quem escreveu ({skill.toLowerCase()} · {scenario.category}).</p>
      <b>✨ Sua missão</b><p>{scenario.mission}</p>
      <b>✍ O que você precisa fazer</b><p>{taskHint}</p>
     </div>
    </div></div></div>
   </section>

   <section className="legacy-sim-card nina-panel">
     <div className="row wrap"><div><h2>🤖 Nina IA no simulador</h2><div className="sub">Mediação pedagógica em etapas, sem revelar a resposta antes da revisão.</div></div><Button variant={aiOptOut?'success':'light'} disabled={busy} onClick={()=>void toggleNoAi()}>{aiOptOut?'Ativar Nina IA':'Usar modo sem IA'}</Button></div>
     {providerAllowed===false&&<div className="notice info-note" role="status"><b>Gemini indisponível no momento pela política de governança.</b><br/>A Nina continuará com fallback pedagógico seguro.</div>}
      <div className="feedbackbox"><b>Como funciona</b><br/>Primeiro, responda do seu jeito, antes de receber ajuda.<br/>Depois, leia apenas uma dica da Nina.<br/>Escreva sua resposta revisada com base na dica.<br/>Explique sua escolha e veja o antes e depois.</div>
     <div className="ai-status"><span className="ai-tag">{skill}</span><span className="ai-tag">{scenario.difficulty}</span><span className="ai-tag">Supabase</span></div>
     {relatedVideos.length>0&&<div className={scenario.difficulty==='dificil'?'notice info-note':'feedbackbox'}><b>{scenario.difficulty==='dificil'?'Cenário de nível difícil':'Quer rever antes de continuar?'}</b><br/>Há {relatedVideos.length} conteúdo(s) publicado(s) no PontoCast para {skill}. <Button variant="light" onClick={()=>void reviewPontoCast()}><Icon name="play"/> Rever conteúdo no PontoCast</Button></div>}
     <div className="row wrap" style={{margin:'12px 0'}}>
      <Badge tone={!attempt?'green':'gray'}>1. Entenda a situação</Badge>
      <Badge tone={step==='attempt_1'?'green':'gray'}>2. Sua primeira resposta</Badge>
      <Badge tone={step==='feedback'?'green':'gray'}>3. Dica da Nina</Badge>
      <Badge tone={step==='revision'?'green':'gray'}>4. Sua resposta revisada</Badge>
      <Badge tone={step==='justification'?'green':'gray'}>5. Explique sua escolha</Badge>
      <Badge tone={step==='completed'?'green':'gray'}>6. Antes e depois</Badge>
      <Badge tone={step==='completed'?'green':'gray'}>7. Exemplo de reescrita</Badge>
     </div>
     <div className="ai-result-box" role="status" aria-live="polite"><b>O que fazer agora:</b><br/>{nextAction}</div>

     {!attempt&&<div className="sim-editor"><label className="field">Sua primeira resposta <span className="small muted">(Tentativa 1)</span><Textarea value={draft1} onChange={e=>setDraft1(e.target.value)} placeholder="Reescreva a mensagem sem consultar uma resposta pronta."/></label><div className="row wrap sim-actions"><Button disabled={busy||draft1.trim().length<3} onClick={()=>void start()}><Icon name="message"/> Registrar minha primeira resposta</Button></div></div>}

     {attempt&&<div className="sim-output">
      <div className="ai-result-box"><b>Dica da Nina:</b><br/>{attempt.feedback_text||'Observe a intenção, a organização e o efeito produzido pela pontuação.'}</div>
      <div className="ai-tags"><span className="ai-tag">não entrega resposta pronta</span><span className="ai-tag">{skill}</span></div>
     </div>}

     {attempt?.status==='feedback'&&<div className="sim-editor">
      <Card className="section-gap"><div className="kicker">Sua primeira resposta <span className="small muted">(Tentativa 1)</span></div><p>{attempt.attempt_1}</p></Card>
      <label className="field">Sua resposta revisada <span className="small muted">(Tentativa 2)</span><Textarea value={draft2} onChange={e=>setDraft2(e.target.value)} placeholder="Escreva uma nova versão, agora considerando a dica."/></label>
      <Button disabled={busy||draft2.trim().length<3} onClick={()=>void revise()}><Icon name="pen"/> Registrar minha resposta revisada</Button>
     </div>}

     {attempt&&['revision','justification','completed'].includes(attempt.status)&&<Card className="section-gap"><div className="kicker">Suas versões</div><p><b>Sua primeira resposta</b> <span className="small muted">(Tentativa 1)</span><br/>{attempt.attempt_1}</p><p><b>Sua resposta revisada</b> <span className="small muted">(Tentativa 2)</span><br/>{attempt.attempt_2}</p></Card>}

     {attempt?.status==='revision'&&<div className="sim-editor"><label className="field">Explique sua escolha<Textarea value={justification} onChange={e=>setJustification(e.target.value)} placeholder="Explique o que você mudou e que efeito de sentido pretendeu produzir."/></label><Button disabled={busy||justification.trim().length<5} onClick={()=>void justify()}><Icon name="check"/> Registrar minha explicação</Button></div>}

     {attempt?.status==='justification'&&<div className="sim-editor"><div className="ai-result-box"><b>Agora veja o antes e depois.</b><br/>Sua primeira resposta, sua resposta revisada e sua explicação já estão registradas. O exemplo de reescrita só será mostrado após este passo.</div><Button disabled={busy} onClick={()=>void compare()}><Icon name="chart"/> Ver antes e depois</Button></div>}

     {attempt?.status==='completed'&&<div className="sim-output">
      <div className="feedbackbox"><b>Antes — sua primeira resposta</b><br/>{attempt.attempt_1}<br/>Pontuação: <code>{String(comparison.punctuation_before||'—')}</code></div>
      <div className="feedbackbox"><b>Depois — sua resposta revisada</b><br/>{attempt.attempt_2}<br/>Pontuação: <code>{String(comparison.punctuation_after||'—')}</code><br/>Houve revisão textual: {comparison.changed?'sim':'não'}</div>
      <div className="feedbackbox"><b>Sua explicação</b><br/>{attempt.justification}</div>
      <div className="ai-result-box"><b>Comentário pedagógico:</b><br/>{String(comparison.nina_feedback||comparison.nina_explanation||comparison.pedagogical_note||'Observe como a revisão reorganizou a leitura e a intenção.')}</div>
      <div className="suggested-answer"><b>Exemplo de reescrita:</b> {String(comparison.nina_suggested_rewrite||attempt.reference_revision_snapshot||'—')}</div>
      <div className="row wrap sim-actions"><Button variant="light" onClick={resetForNewAttempt}>Refazer esta situação</Button>{relatedVideos.length>0&&<Button variant="light" onClick={()=>void reviewPontoCast()}><Icon name="play"/> Rever conteúdo no PontoCast</Button>}</div>
     </div>}

     {error&&<div className="notice danger-note" role="alert" aria-live="assertive"><b>Erro:</b> {error}</div>}
     <div className="privacy-note"><b>Uso de IA:</b> a Gemini pode gerar respostas imprecisas. Não envie nomes, contatos, matrícula, conversas privadas ou dados sensíveis. O backend sanitiza entradas e bloqueia conteúdo sensível. A IA não diagnostica, não classifica, não atribui nota acadêmica e não toma decisões. O modo sem IA e o fallback pedagógico preservam o fluxo.</div>
    </section>
   </div>
  </>
 }
