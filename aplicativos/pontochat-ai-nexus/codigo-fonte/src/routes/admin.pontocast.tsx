import { createFileRoute } from '@tanstack/react-router'
import { AdminPontoCast } from '../features/admin/AdminPages'

export const Route = createFileRoute('/admin/pontocast')({
  head: () => ({
    meta: [
      { title: 'AdminPontoCast — PontoChat Nexo Premium' },
      { name: 'description', content: 'Administração do PontoChat — pontocast.' },
      { property: 'og:title', content: 'AdminPontoCast — PontoChat Nexo Premium' },
      { property: 'og:description', content: 'Administração do PontoChat — pontocast.' },
    ],
  }),
  component: AdminPontoCast,
})
