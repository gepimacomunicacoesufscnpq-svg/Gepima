import { createFileRoute } from '@tanstack/react-router'
import { ConversationsPage } from '../features/conversations/ConversationsPage'

function StudentConversations(){return <ConversationsPage role="student"/>}

export const Route = createFileRoute('/student/conversations')({
  head: () => ({
    meta: [
      { title: 'Conversas do Aluno — Pontochat.ai' },
      { name: 'description', content: 'Sala da turma e grupos do aluno no Pontochat.ai.' },
      { property: 'og:title', content: 'Conversas do Aluno — Pontochat.ai' },
      { property: 'og:description', content: 'Sala da turma e grupos do aluno no Pontochat.ai.' },
    ],
  }),
  component: StudentConversations,
})
