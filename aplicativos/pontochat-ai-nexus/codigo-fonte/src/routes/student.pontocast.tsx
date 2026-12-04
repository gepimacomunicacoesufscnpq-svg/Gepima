import { createFileRoute } from '@tanstack/react-router'
import { StudentPontoCast } from '../features/student/StudentPages'

export const Route = createFileRoute('/student/pontocast')({
  head: () => ({
    meta: [
      { title: 'StudentPontoCast — PontoChat Nexo Premium' },
      { name: 'description', content: 'Área do Aluno do PontoChat — pontocast.' },
      { property: 'og:title', content: 'StudentPontoCast — PontoChat Nexo Premium' },
      { property: 'og:description', content: 'Área do Aluno do PontoChat — pontocast.' },
    ],
  }),
  component: StudentPontoCast,
})
