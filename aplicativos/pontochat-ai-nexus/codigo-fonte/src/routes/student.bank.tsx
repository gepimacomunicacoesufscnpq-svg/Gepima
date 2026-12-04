import { createFileRoute } from '@tanstack/react-router'
import { StudentBank } from '../features/student/StudentPages'

export const Route = createFileRoute('/student/bank')({
  head: () => ({
    meta: [
      { title: 'StudentBank — PontoChat Nexo Premium' },
      { name: 'description', content: 'Área do Aluno do PontoChat — bank.' },
      { property: 'og:title', content: 'StudentBank — PontoChat Nexo Premium' },
      { property: 'og:description', content: 'Área do Aluno do PontoChat — bank.' },
    ],
  }),
  component: StudentBank,
})
