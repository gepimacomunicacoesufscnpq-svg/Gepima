import { FormEvent, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Logo } from '../../components/ui/Logo'
import { Icon } from '../../components/ui/Icon'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { useAuth } from '../../app/AuthContext'
import { sendPasswordReset, signUpWithPassword, updateOwnPassword } from '../../services/auth/auth.service'
import { authErrorMessage } from '../../services/auth/auth.errors'

type Mode='login'|'signup'|'forgot'|'reset'

export function LoginPage(){
 const {currentUser,signIn,loading,error:authError,configured,refreshProfile}=useAuth()
 const nav=useNavigate()
 const location=useLocation()
 const isRecovery=(location.search||'').includes('mode=reset')||(location.hash||'').includes('type=recovery')
 const [mode,setMode]=useState<Mode>(isRecovery?'reset':'login')
 const [email,setEmail]=useState('')
 const [password,setPassword]=useState('')
 const [confirm,setConfirm]=useState('')
 const [fullName,setFullName]=useState('')
 const [role,setRole]=useState<'student'|'teacher'>('student')
 const [error,setError]=useState('')
 const [info,setInfo]=useState('')
 const [busy,setBusy]=useState(false)

 if(currentUser&&mode!=='reset'&&!isRecovery)return <Navigate to={`/${currentUser.role}/home`} replace/>

 function reset(){setError('');setInfo('')}

 async function submit(e:FormEvent){
  e.preventDefault();reset()
  try{
   setBusy(true)
   if(mode==='login'){
    const u=await signIn(email,password)
    nav(`/${u.role}/home`)
    return
   }
   if(mode==='forgot'){
    if(!email.trim())throw new Error('Informe o e-mail cadastrado.')
    await sendPasswordReset(email)
    setInfo('Se este e-mail estiver cadastrado, enviamos um link para redefinir a senha.')
    return
   }
   if(mode==='reset'){
    if(password.length<8)throw new Error('A senha deve ter pelo menos 8 caracteres.')
    if(password!==confirm)throw new Error('As senhas não coincidem.')
    await updateOwnPassword(password)
    setInfo('Senha redefinida com sucesso. Você já pode continuar.')
    const view=await refreshProfile()
    if(view)nav(`/${view.role}/home`)
    else setMode('login')
    return
   }
   if(!fullName.trim())throw new Error('Informe o nome completo.')
   if(!email.trim())throw new Error('Informe o e-mail.')
   if(password.length<8)throw new Error('A senha deve ter pelo menos 8 caracteres.')
   if(password!==confirm)throw new Error('As senhas não coincidem.')
   const {session}=await signUpWithPassword({email,password,fullName,requestedRole:role})
   if(!session){
    setInfo('Conta criada. Verifique seu e-mail para confirmar o cadastro antes de entrar.')
    setMode('login');setPassword('');setConfirm('')
   }
  }catch(err){setError(authErrorMessage(err))}
  finally{setBusy(false)}
 }

 const title=mode==='signup'?'Criar conta no Pontochat.ai':mode==='forgot'?'Recuperar senha':mode==='reset'?'Definir nova senha':'Entrar no Pontochat.ai'
 const sub=mode==='signup'?'Cadastro para aluno ou professor.':mode==='forgot'?'Informe seu e-mail para receber o link de redefinição.':mode==='reset'?'Escolha uma nova senha para sua conta.':'Acesse com o perfil de administrador, professor ou aluno.'
 const showError=!configured||Boolean(error)||(mode==='login'&&Boolean(authError))

 return <div className="auth">
  <section className="auth-brand">
   <div className="brandline"><Logo variant="horizontal" size={72}/></div>
   <h1>Conversas digitais<br/>viram aprendizagem.</h1>
   <p>Ambiente pedagógico para diagnóstico, simulação de conversas, feedback formativo com IA, produção autoral e integração com os vídeos do PontoCast.</p>
   <div className="auth-features">
    <div className="auth-feature"><Icon name="diagnostics"/><b>Diagnósticos</b><span>Inicial + final com liberação docente.</span></div>
    <div className="auth-feature"><Icon name="message"/><b>Simulador</b><span>Pontuação em situações comunicativas.</span></div>
    <div className="auth-feature"><Icon name="play"/><b>PontoCast</b><span>Vídeos das aulas em um só ambiente.</span></div>
   </div>
  </section>
  <section className="auth-panel"><div className="loginbox">
   <Logo dark size={48}/><div className="kicker" style={{marginTop:18}}>PONTUAÇÃO, TEXTUALIDADE E COMUNICAÇÃO</div><h2>{title}</h2><p className="muted">{sub}</p>
   <form className="formstack" onSubmit={submit} aria-describedby={showError?'login-error':undefined}>
    {mode==='signup'&&<>
     <label className="field" htmlFor="signup-name">Nome completo</label>
     <Input id="signup-name" value={fullName} onChange={e=>setFullName(e.target.value)} placeholder="Seu nome completo" autoComplete="name"/>
    </>}
    {mode!=='reset'&&<>
     <label className="field" htmlFor="login-email">E-mail</label>
     <Input id="login-email" aria-invalid={showError} value={email} onChange={e=>setEmail(e.target.value)} placeholder="seu@email.com" autoComplete="email"/>
    </>}
    {mode!=='forgot'&&<>
     <label className="field" htmlFor="login-password">{mode==='reset'?'Nova senha':'Senha'}</label>
     <Input id="login-password" aria-invalid={showError} value={password} onChange={e=>setPassword(e.target.value)} type="password" placeholder="••••••••" autoComplete={mode==='login'?'current-password':'new-password'}/>
    </>}
    {(mode==='signup'||mode==='reset')&&<>
     <label className="field" htmlFor="login-confirm">Confirmar senha</label>
     <Input id="login-confirm" value={confirm} onChange={e=>setConfirm(e.target.value)} type="password" placeholder="••••••••" autoComplete="new-password"/>
    </>}
    {mode==='signup'&&<>
     <label className="field" htmlFor="signup-role">Tipo de conta</label>
     <select id="signup-role" className="input" value={role} onChange={e=>setRole(e.target.value==='teacher'?'teacher':'student')}>
      <option value="student">Aluno</option>
      <option value="teacher">Professor</option>
     </select>
    </>}
    {showError&&<div id="login-error" className="notice danger-note" role="alert" aria-live="assertive"><b>Erro:</b> {error||(mode==='login'?authError:'')||'Supabase não configurado.'}</div>}
    {info&&<div className="notice success-note" role="status" aria-live="polite">{info}</div>}
    <Button variant="navy" disabled={busy||loading||!configured}><Icon name="user"/> {busy||loading?'Processando...':mode==='signup'?'Criar conta':mode==='forgot'?'Enviar link':mode==='reset'?'Salvar nova senha':'Entrar'}</Button>
   </form>
   <div className="separator"/>
   <div className="auth-switch">
    {mode==='login'&&<>
     <button type="button" className="linkbtn" onClick={()=>{reset();setMode('signup')}}>Criar conta (aluno ou professor)</button>
     <button type="button" className="linkbtn" onClick={()=>{reset();setMode('forgot')}}>Esqueci minha senha</button>
    </>}
    {mode!=='login'&&<button type="button" className="linkbtn" onClick={()=>{reset();setMode('login')}}>Voltar para o login</button>}
   </div>
   <p className="small muted" style={{marginTop:16}}>Autenticação real via Supabase Auth. O papel é carregado da tabela protegida <b>profiles</b>. Contas administrativas são criadas apenas pela administração.</p>
  </div></section>
 </div>
}
