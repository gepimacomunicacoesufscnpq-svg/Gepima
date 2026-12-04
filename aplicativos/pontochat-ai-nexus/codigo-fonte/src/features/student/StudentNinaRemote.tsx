import { useEffect, useRef, useState } from 'react'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { PageHeader } from '../../components/ui/PageHeader'
import { askNina, listOwnNinaMessages } from '../../services/domain/nina.service'
import { getAiRuntimePolicy, getMyPrivacyPreferences, setMyAiOptOut } from '../../services/domain/governance.service'
import type { DbNinaMessage, NinaAiResponse, NinaMode } from '../../types/domain'

type ActionKey = 'ANALISAR' | 'CORRIGIR_PONTUACAO' | 'MELHORAR_CLAREZA' | 'REESCREVER_MELHOR'

const actions: { key: ActionKey; label: string; mode: NinaMode; placeholder: string }[] = [
  { key: 'ANALISAR', label: 'Analisar minha mensagem', mode: 'ANALISAR', placeholder: 'Cole ou digite a mensagem que você quer analisar.' },
  { key: 'CORRIGIR_PONTUACAO', label: 'Corrigir pontuação', mode: 'ANALISAR', placeholder: 'Cole ou digite a mensagem para corrigir a pontuação.' },
  { key: 'MELHORAR_CLAREZA', label: 'Melhorar clareza', mode: 'EXPLICAR', placeholder: 'Cole ou digite a mensagem que você quer deixar mais clara.' },
  { key: 'REESCREVER_MELHOR', label: 'Reescrever melhor', mode: 'EXPLICAR', placeholder: 'Cole ou digite a mensagem que você quer reescrever.' },
]

const REVIEW_LABELS = [
  'O que identifiquei:',
  'Problemas encontrados:',
  'Por que isso importa:',
  'Versão corrigida:',
  'Versão melhorada:',
  'Dica:',
]

function parseReviewBlocks(text: string) {
  const normalizedLabels = REVIEW_LABELS.map((l) => l.toLowerCase())
  const lines = text.split('\n')
  const blocks: { title: string; content: string }[] = []
  let current: { title: string; content: string } | null = null
  let hasLabels = false

  for (const raw of lines) {
    const line = raw.trimEnd()
    const lower = line.trim().toLowerCase()
    const labelIndex = normalizedLabels.findIndex((l) => lower.startsWith(l))
    if (labelIndex !== -1) {
      hasLabels = true
      if (current) blocks.push(current)
      const label = REVIEW_LABELS[labelIndex]
      const title = line.trim().slice(0, label.length)
      const rest = line.trim().slice(label.length).trim()
      current = { title, content: rest ? rest + '\n' : '' }
    } else {
      if (current) {
        current.content += line + '\n'
      } else if (line.trim() || blocks.length === 0) {
        if (!blocks.length) blocks.push({ title: '', content: '' })
        blocks[0].content += line + '\n'
      }
    }
  }

  if (current) blocks.push(current)
  if (!hasLabels) return [{ title: '', content: text }]
  return blocks
}

export function StudentNinaRemote() {
  const [messages, setMessages] = useState<DbNinaMessage[]>([])
  const [text, setText] = useState('')
  const [conversationId, setConversationId] = useState<string>(() => crypto.randomUUID())
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [status, setStatus] = useState<{ provider: 'gemini' | 'fallback'; model: string; fallback: boolean } | null>(null)
  const [warning, setWarning] = useState('')
  const [aiOptOut, setAiOptOutState] = useState(false)
  const [providerAllowed, setProviderAllowed] = useState<boolean | null>(null)
  const [action, setAction] = useState<ActionKey>('ANALISAR')
  const bottomRef = useRef<HTMLDivElement | null>(null)

  async function refresh(id = conversationId) {
    try {
      const rows = await listOwnNinaMessages(id)
      setMessages(rows)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível carregar a conversa.')
    }
  }

  useEffect(() => {
    void refresh()
    getMyPrivacyPreferences().then((p) => setAiOptOutState(p.ai_opt_out)).catch(() => {})
    getAiRuntimePolicy().then((p) => setProviderAllowed(p.provider_call_allowed)).catch(() => {})
  }, [])
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, busy])

  const selected = actions.find((a) => a.key === action) || actions[0]

  async function send() {
    const t = text.trim()
    if (busy || !t) return
    setBusy(true)
    setError('')
    setWarning('')
    setStatus(null)
    try {
      const response: NinaAiResponse = await askNina({
        mode: selected.mode,
        text: t,
        conversationId,
        persistMessages: true,
      })
      setConversationId(response.conversation_id)
      setStatus({ provider: response.provider, model: response.model, fallback: response.fallback_used })
      if (response.warning) setWarning(response.warning)
      setText('')
      await refresh(response.conversation_id)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível conversar com a Nina.')
    } finally {
      setBusy(false)
    }
  }

  async function toggleNoAi() {
    try {
      const p = await setMyAiOptOut(!aiOptOut)
      setAiOptOutState(p.ai_opt_out)
      setStatus(null)
      setWarning('')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível alterar a preferência de IA.')
    }
  }

  const globalState: 'active' | 'optout' | 'governance' =
    providerAllowed === false ? 'governance' : aiOptOut ? 'optout' : 'active'

  const globalLabel =
    globalState === 'governance'
      ? 'Modo pedagógico seguro'
      : globalState === 'optout'
        ? 'Nina IA desativada nesta conta'
        : 'Nina IA ativa · Gemini via Supabase'

  const canSend = !busy && Boolean(text.trim()) && globalState !== 'optout'

  return (
    <>
      <PageHeader
        eyebrow="Ecossistema Nexo"
        title="Nina IA"
        subtitle="Assistente de revisão textual para pontuação, clareza e reescrita."
        right={<span className="nexo-palette">🤖 {globalLabel}</span>}
      />
      <div className="nina-classic">
        <section className="nina-chat-card">
          <div className="nina-chat-head">
            <h2>
              Nina IA — Assistente de
              <br />
              revisão textual
            </h2>
            <p>Identifique problemas, entenda as correções e receba sugestões de melhoria.</p>
          </div>
          <div className="nina-howto">
            <b>Como usar a Nina</b>
            <ol>
              <li>Envie ou cole uma mensagem.</li>
              <li>A Nina identifica problemas de pontuação e clareza.</li>
              <li>Você recebe explicações, correções e sugestões de reescrita.</li>
              <li>A Nina não atribui nota nem toma decisões acadêmicas.</li>
            </ol>
          </div>
          <div className="nina-thread-classic" role="log" aria-live="polite" aria-relevant="additions text" aria-label="Conversa com a Nina">
            {!messages.length && (
              <div className="msgrow">
                <div className="chatmsg teacher">
                  <div className="who nina-who">Nina IA</div>
                  Olá! Envie uma mensagem e eu posso identificar problemas, explicar as correções e sugerir uma versão melhorada.
                  <span className="time">agora</span>
                </div>
              </div>
            )}
            {messages.map((m) => (
              <div className={`msgrow ${m.role === 'user' ? 'out' : ''}`} key={m.id}>
                <div className={`chatmsg ${m.role === 'user' ? 'student' : 'teacher'}`}>
                  {m.role === 'assistant' && <div className="who nina-who">Nina IA</div>}
                  {m.role === 'assistant' ? (
                    <div className="nina-answer-card">
                      <div className="nina-answer-head">Revisão da Nina</div>
                      <div className="nina-review-content">
                        {parseReviewBlocks(m.content).map((block, idx) =>
                          block.title ? (
                            <div key={idx} className="nina-review-block">
                              <div className="nina-review-title">{block.title}</div>
                              <div className="nina-review-body">{block.content}</div>
                            </div>
                          ) : (
                            <div key={idx} className="nina-review-body">
                              {block.content}
                            </div>
                          )
                        )}
                      </div>
                    </div>
                  ) : (
                    <span className="chatmsg-text">{m.content}</span>
                  )}
                  <span className="time">
                    {new Date(m.created_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                    {m.role === 'user' ? ' ✓✓' : ''}
                  </span>
                </div>
              </div>
            ))}
            {busy && (
              <div className="msgrow">
                <div className="chatmsg teacher">
                  <div className="who nina-who">Nina IA</div>
                  Revisando sua mensagem...
                  <span className="time">agora</span>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>
          {status?.fallback && (
            <div className="notice info-note" role="status" aria-live="polite">
              <b>Esta resposta usou fallback seguro.</b>
              <br />
              A Gemini não respondeu ou está temporariamente indisponível. Você pode tentar novamente.
            </div>
          )}
          {warning && (
            <div className="notice info-note" role="status" aria-live="polite">
              <b>Informação:</b> {warning}
            </div>
          )}
          {error && (
            <div className="notice danger-note" role="alert" aria-live="assertive">
              <b>Erro:</b> {error}
            </div>
          )}
          <div className="nina-composer-classic">
            <Input
              aria-label="Mensagem para a Nina"
              value={text}
              disabled={busy || globalState === 'optout'}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  void send()
                }
              }}
              placeholder={globalState === 'optout' ? 'Ative a Nina IA para revisar mensagens.' : selected.placeholder}
            />
            <Button disabled={!canSend} onClick={() => void send()}>
              {busy ? 'Revisando...' : 'Revisar'}
            </Button>
          </div>
        </section>
        <aside className="nina-quick-card">
          {globalState === 'optout' && (
            <div className="notice info-note" role="status">
              <b>Nina IA está desativada nesta conta.</b>
              <br />
              Ative para usar a Gemini. Você poderá desativar novamente nas preferências de privacidade.
              <br />
              <Button disabled={busy} onClick={() => void toggleNoAi()}>
                Ativar Nina IA
              </Button>
            </div>
          )}
          {globalState === 'governance' && (
            <div className="notice info-note" role="status">
              <b>Modo pedagógico seguro.</b>
              <br />
              Gemini indisponível no momento pela política de governança. A Nina continuará com fallback pedagógico seguro.
            </div>
          )}
          <div className="row wrap">
            <h3>O que você quer fazer?</h3>
            <span className={`backend-badge ${globalState === 'active' ? 'online' : 'local'}`}>{globalLabel}</span>
          </div>
          <div className="privacy-note">Escolha uma ação e depois escreva sua mensagem.</div>
          {actions.map((a) => (
            <button
              className={`quick-command ${action === a.key ? 'is-active' : ''}`}
              aria-pressed={action === a.key}
              disabled={busy || globalState === 'optout'}
              onClick={() => setAction(a.key)}
              key={a.key}
            >
              {a.label}
            </button>
          ))}
          {status && (
            <div className="privacy-note">
              <b>Rastreabilidade:</b> modelo {status.model}.{' '}
              {status.fallback
                ? 'A última resposta usou o modo pedagógico seguro.'
                : 'A última resposta foi processada pela Gemini no backend.'}
            </div>
          )}
          <div className="privacy-note">
            <b>IA com transparência:</b> respostas geradas pela Gemini podem conter erros e nunca são usadas para diagnóstico,
            perfilamento, classificação, nota acadêmica ou decisão disciplinar/acadêmica. Não envie nomes, contatos, matrícula,
            conversas privadas ou dados sensíveis. O backend minimiza, mascara e pode bloquear o envio externo.
          </div>
          {globalState !== 'optout' && (
            <button className="nina-privacy-link" disabled={busy} onClick={() => void toggleNoAi()}>
              Preferências de IA: usar sem IA
            </button>
          )}
        </aside>
      </div>
    </>
  )
}
