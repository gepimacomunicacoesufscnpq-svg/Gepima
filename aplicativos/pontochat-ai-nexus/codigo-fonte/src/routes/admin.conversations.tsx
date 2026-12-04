import { createFileRoute } from '@tanstack/react-router'
import { ConversationsPage } from '../features/conversations/ConversationsPage'

function AdminConversations(){return <ConversationsPage role="admin"/>}

export const Route = createFileRoute('/admin/conversations')({
  head: () => ({
    meta: [
      { title: 'Conversas do Administrador — Pontochat.ai' },
      { name: 'description', content: 'Sala geral e grupos das turmas em que o administrador é professor no Pontochat.ai.' },
      { property: 'og:title', content: 'Conversas do Administrador — Pontochat.ai' },
      { property: 'og:description', content: 'Sala geral e grupos das turmas em que o administrador é professor no Pontochat.ai.' },
    ],
  }),
  component: AdminConversations,
})
