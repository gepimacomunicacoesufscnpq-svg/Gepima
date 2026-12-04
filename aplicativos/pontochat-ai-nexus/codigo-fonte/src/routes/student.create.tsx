import { createFileRoute } from '@tanstack/react-router'
import { StudentCreate } from '../features/student/StudentPages'

export const Route = createFileRoute('/student/create')({
  head: () => ({
    meta: [
      { title: 'StudentCreate — PontoChat Nexo Premium' },
      { name: 'description', content: 'Área do Aluno do PontoChat — create.' },
      { property: 'og:title', content: 'StudentCreate — PontoChat Nexo Premium' },
      { property: 'og:description', content: 'Área do Aluno do PontoChat — create.' },
    ],
  }),
  component: StudentCreate,
})
