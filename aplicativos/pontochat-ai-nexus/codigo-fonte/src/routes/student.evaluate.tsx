import { createFileRoute } from '@tanstack/react-router'
import { StudentEvaluate } from '../features/student/StudentPages'

export const Route = createFileRoute('/student/evaluate')({
  head: () => ({
    meta: [
      { title: 'StudentEvaluate — PontoChat Nexo Premium' },
      { name: 'description', content: 'Área do Aluno do PontoChat — evaluate.' },
      { property: 'og:title', content: 'StudentEvaluate — PontoChat Nexo Premium' },
      { property: 'og:description', content: 'Área do Aluno do PontoChat — evaluate.' },
    ],
  }),
  component: StudentEvaluate,
})
