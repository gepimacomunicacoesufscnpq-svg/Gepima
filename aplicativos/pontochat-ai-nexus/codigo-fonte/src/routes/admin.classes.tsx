import { createFileRoute } from '@tanstack/react-router'
import { AdminClasses } from '../features/admin/AdminPages'

export const Route = createFileRoute('/admin/classes')({
  head: () => ({
    meta: [
      { title: 'AdminClasses — PontoChat Nexo Premium' },
      { name: 'description', content: 'Administração do PontoChat — classes.' },
      { property: 'og:title', content: 'AdminClasses — PontoChat Nexo Premium' },
      { property: 'og:description', content: 'Administração do PontoChat — classes.' },
    ],
  }),
  component: AdminClasses,
})
