import { createFileRoute } from '@tanstack/react-router'
import { TeacherEvaluations } from '../features/teacher/TeacherPages'

export const Route = createFileRoute('/teacher/evaluations')({
  head: () => ({
    meta: [
      { title: 'TeacherEvaluations — PontoChat Nexo Premium' },
      { name: 'description', content: 'Área do Professor do PontoChat — evaluations.' },
      { property: 'og:title', content: 'TeacherEvaluations — PontoChat Nexo Premium' },
      { property: 'og:description', content: 'Área do Professor do PontoChat — evaluations.' },
    ],
  }),
  component: TeacherEvaluations,
})
