import { createFileRoute } from '@tanstack/react-router'
import { ScenarioManagerPage } from '../features/scenarios/ScenarioManagerPage'

export const Route = createFileRoute('/admin/scenarios')({
  head: () => ({
    meta: [
      { title: 'Cenários do Simulador — PontoChat Nexo Premium' },
      { name: 'description', content: 'Gestão de cenários do Simulador (admin).' },
      { property: 'og:title', content: 'Cenários do Simulador — PontoChat Nexo Premium' },
      { property: 'og:description', content: 'Gestão de cenários do Simulador (admin).' },
    ],
  }),
  component: () => <ScenarioManagerPage role="admin"/>,
})
