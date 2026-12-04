import { createFileRoute } from '@tanstack/react-router'
import { LoginPage } from '../features/auth/LoginPage'

export const Route = createFileRoute('/')({
  head: () => ({
    meta: [
      { title: 'Entrar — PontoChat Nexo Premium' },
      { name: 'description', content: 'Acesso ao PontoChat — Nexo Premium: pontuação, Nina IA e PontoCast.' },
      { property: 'og:title', content: 'Entrar — PontoChat Nexo Premium' },
      { property: 'og:description', content: 'Acesso ao PontoChat — Nexo Premium: pontuação, Nina IA e PontoCast.' },
    ],
  }),
  component: LoginPage,
})
