import { createFileRoute } from '@tanstack/react-router'
import { TeacherClasses } from '../features/teacher/TeacherPages'

export const Route = createFileRoute('/teacher/classes')({
  head: () => ({
    meta: [
      { title: 'TeacherClasses — PontoChat Nexo Premium' },
      { name: 'description', content: 'Área do Professor do PontoChat — classes.' },
      { property: 'og:title', content: 'TeacherClasses — PontoChat Nexo Premium' },
      { property: 'og:description', content: 'Área do Professor do PontoChat — classes.' },
    ],
  }),
  component: TeacherClasses,
})
