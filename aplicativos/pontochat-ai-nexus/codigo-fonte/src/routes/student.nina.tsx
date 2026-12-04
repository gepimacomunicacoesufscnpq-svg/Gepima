import { createFileRoute } from '@tanstack/react-router'
import { StudentNina } from '../features/student/StudentPages'

export const Route = createFileRoute('/student/nina')({
  head: () => ({
    meta: [
      { title: 'StudentNina — PontoChat Nexo Premium' },
      { name: 'description', content: 'Área do Aluno do PontoChat — nina.' },
      { property: 'og:title', content: 'StudentNina — PontoChat Nexo Premium' },
      { property: 'og:description', content: 'Área do Aluno do PontoChat — nina.' },
    ],
  }),
  component: StudentNina,
})
