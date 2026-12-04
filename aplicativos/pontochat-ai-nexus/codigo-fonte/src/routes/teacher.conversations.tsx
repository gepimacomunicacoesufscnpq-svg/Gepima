import { createFileRoute } from '@tanstack/react-router'
import { ConversationsPage } from '../features/conversations/ConversationsPage'

function TeacherConversations(){return <ConversationsPage role="teacher"/>}

export const Route = createFileRoute('/teacher/conversations')({
  head: () => ({
    meta: [
      { title: 'Conversas do Professor — Pontochat.ai' },
      { name: 'description', content: 'Sala geral e grupos das turmas do professor no Pontochat.ai.' },
      { property: 'og:title', content: 'Conversas do Professor — Pontochat.ai' },
      { property: 'og:description', content: 'Sala geral e grupos das turmas do professor no Pontochat.ai.' },
    ],
  }),
  component: TeacherConversations,
})
