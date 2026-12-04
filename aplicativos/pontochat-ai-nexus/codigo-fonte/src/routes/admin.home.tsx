import { createFileRoute } from '@tanstack/react-router'
import { AdminHome } from '../features/admin/AdminPages'

export const Route = createFileRoute('/admin/home')({
  head: () => ({
    meta: [
      { title: 'AdminHome — PontoChat Nexo Premium' },
      { name: 'description', content: 'Administração do PontoChat — home.' },
      { property: 'og:title', content: 'AdminHome — PontoChat Nexo Premium' },
      { property: 'og:description', content: 'Administração do PontoChat — home.' },
    ],
  }),
  component: AdminHome,
})
