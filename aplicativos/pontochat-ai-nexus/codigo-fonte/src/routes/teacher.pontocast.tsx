import { createFileRoute } from '@tanstack/react-router'
import { TeacherPontoCast } from '../features/teacher/TeacherPages'

export const Route = createFileRoute('/teacher/pontocast')({
  head: () => ({
    meta: [
      { title: 'TeacherPontoCast — PontoChat Nexo Premium' },
      { name: 'description', content: 'Área do Professor do PontoChat — pontocast.' },
      { property: 'og:title', content: 'TeacherPontoCast — PontoChat Nexo Premium' },
      { property: 'og:description', content: 'Área do Professor do PontoChat — pontocast.' },
    ],
  }),
  component: TeacherPontoCast,
})
