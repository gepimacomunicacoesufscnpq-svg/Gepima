import { createFileRoute } from '@tanstack/react-router'
import { AdminDiagnostics } from '../features/admin/AdminPages'

export const Route = createFileRoute('/admin/diagnostics')({
  head: () => ({
    meta: [
      { title: 'AdminDiagnostics — PontoChat Nexo Premium' },
      { name: 'description', content: 'Administração do PontoChat — diagnostics.' },
      { property: 'og:title', content: 'AdminDiagnostics — PontoChat Nexo Premium' },
      { property: 'og:description', content: 'Administração do PontoChat — diagnostics.' },
    ],
  }),
  component: AdminDiagnostics,
})
