import { createFileRoute } from '@tanstack/react-router'
import { StudentHome } from '../features/student/StudentPages'

export const Route = createFileRoute('/student/home')({
  head: () => ({
    meta: [
      { title: 'StudentHome — PontoChat Nexo Premium' },
      { name: 'description', content: 'Área do Aluno do PontoChat — home.' },
      { property: 'og:title', content: 'StudentHome — PontoChat Nexo Premium' },
      { property: 'og:description', content: 'Área do Aluno do PontoChat — home.' },
    ],
  }),
  component: StudentHome,
})
