import { FormEvent, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useLocalApp } from '../../app/LocalAppContext'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Icon } from '../../components/ui/Icon'
import { Input, Textarea } from '../../components/ui/Input'
import { MetricCard } from '../../components/ui/MetricCard'
import { PageHeader } from '../../components/ui/PageHeader'
import { EXAMPLES, PERCEPTION } from '../../data/mockData'
import { avg, localAnalyze, localNinaReply } from '../../data/helpers'
import { StudentDiagnostics } from '../diagnostics/StudentDiagnostics'
import { PontoCastPage } from '../pontocast/PontoCastPage'
import { StudentSimulatorRemote } from './StudentSimulatorRemote'
import { StudentNinaRemote } from './StudentNinaRemote'
import { StudentDashboardRemote } from './StudentDashboardRemote'
import { StudentEvaluateRemote } from './StudentEvaluateRemote'
import { StudentCreateRemote } from './StudentCreateRemote'

export { StudentDiagnostics }

function LegacyStudentHome(){
 const {currentUser,store,getAttempt}=useLocalApp();const nav=useNavigate();if(!currentUser)return null
 const ini=getAttempt(currentUser.id,'initial'),fin=getAttempt(currentUser.id,'final');const rel=!!(currentUser.classId&&store.releases[currentUser.classId]);const rating=store.perception[currentUser.id]?.avg||0
 const title=!ini?'Realize o Diagnóstico Inicial':rel&&!fin?'Diagnóstico Final liberado':!rel?'Continue praticando no simulador':'Compare sua evolução'
 const help=!ini?'Após o envio, você verá o gabarito com seus erros, acertos e feedback por questão.':rel&&!fin?'Seu professor liberou a atividade final. Faça quando estiver preparado(a).':!rel?'O diagnóstico final ainda não foi liberado. Use o simulador, o PontoCast e o Banco para praticar.':'Revise os gabaritos e observe o que mudou entre o início e o final.'
 return <>
  <section className="hero"><div className="hero-grid"><div><Badge className="hero-badge"><Icon name="message"/> PontoChat Nexo Premium V6.21 FINAL React</Badge><h1>Pontuar é construir sentido.</h1><p>Analise mensagens, experimente reescritas, compreenda efeitos de sentido e acompanhe os conteúdos produzidos no PontoCast.</p><div className="row wrap hero-actions"><Button variant="light" onClick={()=>nav('/student/simulator')}><Icon name="message"/> Abrir simulador</Button><Button variant="orange" onClick={()=>nav('/student/pontocast')}><Icon name="play"/> Assistir ao PontoCast</Button></div></div>
   <div className="preview-phone"><div className="phone-head"><b>Nina IA • PontoChat</b><br/><span>ambiente pedagógico seguro</span></div><div className="chatbg"><div className="bubble left"><b>Aluno</b><br/>professor posso entregar amanhã não consegui terminar</div><div className="bubble ai"><b>Nina IA</b><br/>O início parece ter um vocativo. Que sinal ajuda a separar “Professor” do restante da mensagem?</div><div className="bubble right">Professor, posso entregar amanhã? Não consegui terminar.</div></div></div>
  </div></section>
  <div className="grid4 quick"><MetricCard icon="diagnostics" label="Diagnóstico inicial" value={ini?`${ini.score}%`:'—'} sub={ini?'Concluído':'Pendente'}/><MetricCard icon={rel?'unlock':'lock'} label="Diagnóstico final" value={fin?`${fin.score}%`:rel?'Liberado':'Bloqueado'} sub={fin?'Concluído':rel?'Disponível':'Aguardando professor'}/><MetricCard icon="message" label="Simulador" value={String(store.simulator[currentUser.id]?.length||0)} sub="atividades registradas"/><MetricCard icon="star" label="Avaliação" value={rating?`${rating.toFixed(1)}/5`:'—'} sub={rating?'respondida':'não respondida'}/></div>
  <div className="grid2 section-gap"><Card><div className="row"><div><div className="kicker">Próximo passo</div><h3 style={{margin:'5px 0'}}>{title}</h3></div><Icon name={!ini?'diagnostics':rel?'unlock':'message'}/></div><p className="muted">{help}</p><Button onClick={()=>nav(!ini||rel?'/student/diagnostics':'/student/simulator')}>Continuar</Button></Card><Card><div className="kicker">PontoCast</div><h3>Conteúdos audiovisuais da aula</h3><p className="muted">Os vídeos publicados pelo administrador aparecem em uma biblioteca integrada ao PontoChat, com busca e categorias.</p><Button variant="light" onClick={()=>nav('/student/pontocast')}><Icon name="play"/> Abrir biblioteca</Button></Card></div>
 </>
}

function LegacyStudentSimulator(){
 const {currentUser,addSimulator}=useLocalApp();const [index,setIndex]=useState(0);const [draft,setDraft]=useState('');const [result,setResult]=useState<null|{score:number;tags:string[];tips:string[]}>(null);const e=EXAMPLES[index]
 if(!currentUser)return null
 const teacherReplies=['Não entendi: você está pedindo autorização ou avisando?','Você está convidando o grupo ou confirmando o horário?','O prazo é hoje? Como deixar a urgência mais clara?','Certo. Você está apenas avisando que chegou?','Essa mensagem pode ser entendida de duas formas. Qual é a intenção?','Quais itens precisam ficar separados para facilitar a leitura?','Isso é um alerta. Como a pontuação pode reforçá-lo?','O tom parece literal ou irônico?','A mensagem está adequada para uma comunicação mais formal?','Essa fala é sua ou está sendo citada?','A primeira parte apresenta uma condição?','A segunda parte deve ser entendida como pergunta?']
 function analyze(){if(!draft.trim())return;const r=localAnalyze(draft);setResult(r);addSimulator(currentUser!.id,{date:new Date().toISOString(),exampleId:e.id,text:draft,score:r.score,feedback:r.tips.join(' ')})}
 return <><PageHeader eyebrow="Ecossistema Nexo" title="Simulador de conversa" subtitle="Pontuação, intenção e efeitos de sentido em situações comunicativas simuladas." right={<span className="nexo-palette">🎨 paleta Nexo ativa</span>}/>
  <div className="legacy-sim-layout">
   <section className="legacy-sim-card"><div className="legacy-sim-title"><div className="row wrap"><div><h2>Simulador de<br/>conversa</h2><p>Conversas fictícias inspiradas em apps de mensagens, sem marca real.</p></div><select className="input scenario-select" aria-label="Selecionar cenário do simulador" value={index} onChange={x=>{setIndex(Number(x.target.value));setDraft('');setResult(null)}}>{EXAMPLES.map((x,i)=><option key={x.id} value={i}>#{i+1} • {x.cat}</option>)}</select></div></div><div className="phone-stage"><div className="phone-shell"><div className="phone-class"><b>2º ano B · {e.cat}</b><span>ambiente pedagógico seguro</span></div><div className="phone-messages"><div className="msgrow out"><div className="chatmsg student"><div className="who">Aluno</div>{e.raw}<span className="error-pill">⚠ erro associado</span><span className="time">07:42 ✓✓</span></div></div><div className="msgrow"><div className="chatmsg teacher"><div className="who nina-who">Professor</div>{teacherReplies[index]}<span className="time">07:43</span></div></div><div className="mission-card"><b>✨ Missão</b><p>Corrija a mensagem destacada e explique como a pontuação muda o sentido.</p></div></div></div></div></section>
   <section className="legacy-sim-card nina-panel"><div className="row wrap"><div><h2>🤖 Nina IA no simulador</h2><div className="sub">Feedback pedagógico após o envio da sua reescrita.</div></div><span className="backend-badge local">modo local</span></div><div className="ai-status"><span className="ai-tag">{e.skill}</span><span className="ai-tag">{e.level}</span><span className="ai-tag">efeito de sentido</span></div><div className="sim-editor"><label className="field">Sua reescrita<Textarea value={draft} onChange={x=>setDraft(x.target.value)} placeholder="Ex.: Professor, posso entregar amanhã? Não consegui terminar."/></label><div className="row wrap sim-actions"><Button onClick={analyze}><Icon name="bot"/> Analisar com Nina IA</Button><Button variant="light" onClick={()=>{setDraft('');setResult(null)}}>Limpar</Button></div></div>{result?<div className="sim-output"><div className="ai-result-box"><b>Feedback da Nina:</b><br/>{result.tips.length?result.tips.join(' '):'A reescrita está bem pontuada para a intenção indicada.'}</div><div className="ai-tags">{result.tags.map(t=><span className="ai-tag" key={t}>{t}</span>)}<span className="ai-tag">análise local: {result.score}/100</span></div><p className="ai-explanation">{e.feedback}</p><div className="suggested-answer"><b>Uma possibilidade:</b> {e.answer}</div></div>:<div className="sim-output"><div className="ai-result-box"><b>Pronto para analisar.</b><br/>Reescreva a mensagem e envie para receber feedback sobre pontuação, intenção, clareza e efeito de sentido.</div><div className="ai-tags"><span className="ai-tag">análise local</span><span className="ai-tag">pontuação</span><span className="ai-tag">clareza</span></div><p className="ai-explanation">Digite sua versão pontuada para receber uma análise.</p></div>}<div className="privacy-note">Não insira nomes completos, telefone, CPF, matrícula ou conversas privadas reais. Nesta etapa, a análise permanece local e fictícia.</div></section>
  </div></>
}

function LegacyStudentNina(){
 const {currentUser,store,addNinaMessage}=useLocalApp();const [text,setText]=useState('');if(!currentUser)return null
 const defaultMsgs=[{r:'ai' as const,t:'Olá! Sou a Nina IA. Posso analisar mensagens, criar desafios com conversas de apps, identificar problemas de pontuação e explicar o efeito de sentido.'}]
 const messages=store.ninaChats[currentUser.id]?.length?store.ninaChats[currentUser.id]:defaultMsgs
 const quick=['Analise: professor posso entregar amanhã não consegui terminar','Crie um desafio com erro de vocativo','Explique como uma vírgula muda o sentido','Como transformar conversa em atividade?']
 function send(value=text){const t=value.trim();if(!t)return;addNinaMessage(currentUser!.id,'user',t);addNinaMessage(currentUser!.id,'ai',localNinaReply(t));setText('')}
 return <><PageHeader eyebrow="Ecossistema Nexo" title="Nina IA" subtitle="Tutora de pontuação e comunicação digital." right={<span className="nexo-palette">🤖 modo local</span>}/><div className="nina-classic"><section className="nina-chat-card"><div className="nina-chat-head"><h2>Nina IA — Tutora de<br/>pontuação</h2><p>Converse, peça análise e gere desafios com erros associados.</p></div><div className="nina-thread-classic">{messages.map((m,i)=><div className={`msgrow ${m.r==='user'?'out':''}`} key={i}><div className={`chatmsg ${m.r==='user'?'student':'teacher'}`}>{m.r==='ai'&&<div className="who nina-who">Nina IA</div>}{m.t}<span className="time">agora{m.r==='user'?' ✓✓':''}</span></div></div>)}</div><div className="nina-composer-classic"><Input value={text} onChange={e=>setText(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')send()}} placeholder="Ex.: analise: professor posso entregar..."/><Button onClick={()=>send()}>Enviar</Button></div></section><aside className="nina-quick-card"><div className="row wrap"><h3>Comandos rápidos</h3><span className="backend-badge local">local</span></div>{quick.map(q=><button className="quick-command" onClick={()=>send(q)} key={q}>{q}</button>)}<div className="privacy-note"><b>Uso responsável:</b> não envie dados pessoais, conversas privadas reais ou informações sensíveis.</div></aside></div></>
}

export function StudentPontoCast(){return <PontoCastPage role="student"/>}

export function StudentBank(){return <><PageHeader eyebrow="Repertório pedagógico" title="Banco de exemplos" subtitle="Compare mensagens com ruído e versões reescritas. Os exemplos são fictícios e não reproduzem conversas privadas."/><div className="grid3">{EXAMPLES.map(e=><Card key={e.id}><div className="row wrap"><Badge tone="gray">{e.cat}</Badge><Badge>{e.level}</Badge></div><h3>{e.skill}</h3><div className="feedbackbox"><b>Antes</b><br/>{e.raw}</div><div className="notice success-note example-good"><b>Uma possibilidade</b><br/>{e.answer}</div><p className="muted">{e.feedback}</p></Card>)}</div></>}

function LegacyStudentCreate(){
 const {currentUser,store,addCreation}=useLocalApp();const [raw,setRaw]=useState('');const [fixed,setFixed]=useState('');const [why,setWhy]=useState('');if(!currentUser)return null
 const items=store.created[currentUser.id]||[]
 function submit(e:FormEvent){e.preventDefault();addCreation(currentUser!.id,{date:new Date().toISOString(),raw,fixed,why});setRaw('');setFixed('');setWhy('')}
 return <><PageHeader eyebrow="Produção autoral" title="Criar conversa" subtitle="Crie uma situação fictícia, proponha uma reescrita e justifique a escolha de pontuação."/><div className="grid2"><Card><form className="formstack compact-top" onSubmit={submit}><label className="field">Mensagem com ruído<Textarea required value={raw} onChange={e=>setRaw(e.target.value)} placeholder="Ex.: gente precisamos enviar agora o prazo acaba hoje"/></label><label className="field">Versão reescrita<Textarea required value={fixed} onChange={e=>setFixed(e.target.value)} placeholder="Ex.: Gente, precisamos enviar agora! O prazo acaba hoje."/></label><label className="field">Justificativa<Textarea required value={why} onChange={e=>setWhy(e.target.value)} placeholder="Explique o efeito de sentido."/></label><Button><Icon name="check"/> Salvar criação</Button></form></Card><Card><h3>Criações salvas</h3>{items.length?items.slice().reverse().map((x,i)=><div className="quizitem" key={i}><b>{x.fixed}</b><p className="small muted">{new Date(x.date).toLocaleString('pt-BR')}</p><p className="muted">{x.why}</p></div>):<p className="muted">Nenhuma criação registrada ainda.</p>}</Card></div></>
}

function LegacyStudentEvaluate(){
 const {currentUser,store,savePerception}=useLocalApp();if(!currentUser)return null
 const saved=store.perception[currentUser.id];const [vals,setVals]=useState<number[]>(saved?.values||[4,4,4,4,4])
 if(!store.settings.perceptionOpen&&!saved)return <div className="lockbox"><div className="lockicon"><Icon name="lock"/></div><h3>Avaliação encerrada</h3><p className="muted">O questionário não está disponível neste momento.</p></div>
 function save(){savePerception(currentUser!.id,{values:vals,avg:avg(vals),updatedAt:new Date().toISOString()})}
 return <><PageHeader eyebrow="Percepção do usuário" title="Avalie o PontoChat" subtitle="O questionário de percepção foi mantido e passa a utilizar este nome."/><Card><div className="notice info-note">Escala: 1 = discordo totalmente • 5 = concordo totalmente.</div>{PERCEPTION.map((q,i)=>{const inputId=`legacy-perception-${i+1}`;return <div className="rating-row" key={q}><label htmlFor={inputId}><b>{q}</b></label><input id={inputId} aria-valuetext={`${vals[i]} de 5`} className="slider" type="range" min="1" max="5" value={vals[i]} onChange={e=>setVals(v=>v.map((x,j)=>j===i?Number(e.target.value):x))}/><output htmlFor={inputId}>{vals[i]} de 5</output></div>})}<Button className="eval-save" onClick={save}><Icon name="check"/> Salvar avaliação</Button></Card></>
}

export function StudentSimulator(){return <StudentSimulatorRemote/>}

export function StudentNina(){return <StudentNinaRemote/>}

export function StudentHome(){return <StudentDashboardRemote/>}

export function StudentEvaluate(){return <StudentEvaluateRemote/>}

export function StudentCreate(){return <StudentCreateRemote/>}
