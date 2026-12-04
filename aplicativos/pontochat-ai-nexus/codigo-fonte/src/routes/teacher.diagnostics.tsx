import { createFileRoute } from '@tanstack/react-router'
import { TeacherDiagnostics } from '../features/teacher/TeacherPages'

export const Route = createFileRoute('/teacher/diagnostics')({
  head: () => ({
    meta: [
      { title: 'TeacherDiagnostics — PontoChat Nexo Premium' },
      { name: 'description', content: 'Área do Professor do PontoChat — diagnostics.' },
      { property: 'og:title', content: 'TeacherDiagnostics — PontoChat Nexo Premium' },
      { property: 'og:description', content: 'Área do Professor do PontoChat — diagnostics.' },
    ],
  }),
  component: TeacherDiagnostics,
})
