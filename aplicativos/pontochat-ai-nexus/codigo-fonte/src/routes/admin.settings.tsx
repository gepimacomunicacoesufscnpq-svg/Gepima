import { createFileRoute } from '@tanstack/react-router'
import { AdminSettings } from '../features/admin/AdminPages'

export const Route = createFileRoute('/admin/settings')({
  head: () => ({
    meta: [
      { title: 'AdminSettings — PontoChat Nexo Premium' },
      { name: 'description', content: 'Administração do PontoChat — settings.' },
      { property: 'og:title', content: 'AdminSettings — PontoChat Nexo Premium' },
      { property: 'og:description', content: 'Administração do PontoChat — settings.' },
    ],
  }),
  component: AdminSettings,
})
