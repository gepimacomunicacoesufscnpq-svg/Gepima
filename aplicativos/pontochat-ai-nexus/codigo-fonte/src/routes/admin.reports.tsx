import { createFileRoute } from '@tanstack/react-router'
import { AdminReports } from '../features/admin/AdminPages'

export const Route = createFileRoute('/admin/reports')({
  head: () => ({
    meta: [
      { title: 'AdminReports — PontoChat Nexo Premium' },
      { name: 'description', content: 'Administração do PontoChat — reports.' },
      { property: 'og:title', content: 'AdminReports — PontoChat Nexo Premium' },
      { property: 'og:description', content: 'Administração do PontoChat — reports.' },
    ],
  }),
  component: AdminReports,
})
