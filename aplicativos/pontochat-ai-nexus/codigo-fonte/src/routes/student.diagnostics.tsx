import { createFileRoute } from '@tanstack/react-router'
import { StudentDiagnostics } from '../features/student/StudentPages'

export const Route = createFileRoute('/student/diagnostics')({
  head: () => ({
    meta: [
      { title: 'StudentDiagnostics — PontoChat Nexo Premium' },
      { name: 'description', content: 'Área do Aluno do PontoChat — diagnostics.' },
      { property: 'og:title', content: 'StudentDiagnostics — PontoChat Nexo Premium' },
      { property: 'og:description', content: 'Área do Aluno do PontoChat — diagnostics.' },
    ],
  }),
  component: StudentDiagnostics,
})
