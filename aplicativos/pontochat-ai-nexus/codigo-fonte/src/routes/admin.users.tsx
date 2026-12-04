import { createFileRoute } from '@tanstack/react-router'
import { AdminUsers } from '../features/admin/AdminPages'

export const Route = createFileRoute('/admin/users')({
  head: () => ({
    meta: [
      { title: 'AdminUsers — PontoChat Nexo Premium' },
      { name: 'description', content: 'Administração do PontoChat — users.' },
      { property: 'og:title', content: 'AdminUsers — PontoChat Nexo Premium' },
      { property: 'og:description', content: 'Administração do PontoChat — users.' },
    ],
  }),
  component: AdminUsers,
})
