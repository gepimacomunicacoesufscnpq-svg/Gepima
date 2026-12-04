import { createFileRoute } from '@tanstack/react-router'
import { TeacherHome } from '../features/teacher/TeacherPages'

export const Route = createFileRoute('/teacher/home')({
  head: () => ({
    meta: [
      { title: 'TeacherHome — PontoChat Nexo Premium' },
      { name: 'description', content: 'Área do Professor do PontoChat — home.' },
      { property: 'og:title', content: 'TeacherHome — PontoChat Nexo Premium' },
      { property: 'og:description', content: 'Área do Professor do PontoChat — home.' },
    ],
  }),
  component: TeacherHome,
})
