import { createFileRoute } from '@tanstack/react-router'
import { StudentSimulator } from '../features/student/StudentPages'

export const Route = createFileRoute('/student/simulator')({
  head: () => ({
    meta: [
      { title: 'StudentSimulator — PontoChat Nexo Premium' },
      { name: 'description', content: 'Área do Aluno do PontoChat — simulator.' },
      { property: 'og:title', content: 'StudentSimulator — PontoChat Nexo Premium' },
      { property: 'og:description', content: 'Área do Aluno do PontoChat — simulator.' },
    ],
  }),
  component: StudentSimulator,
})
