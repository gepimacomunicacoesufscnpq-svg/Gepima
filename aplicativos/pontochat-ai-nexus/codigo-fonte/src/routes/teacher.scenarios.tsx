import { createFileRoute } from '@tanstack/react-router'
import { ScenarioManagerPage } from '../features/scenarios/ScenarioManagerPage'

export const Route = createFileRoute('/teacher/scenarios')({
  head: () => ({
    meta: [
      { title: 'Cenários do Simulador — PontoChat Nexo Premium' },
      { name: 'description', content: 'Gestão de cenários do Simulador (teacher).' },
      { property: 'og:title', content: 'Cenários do Simulador — PontoChat Nexo Premium' },
      { property: 'og:description', content: 'Gestão de cenários do Simulador (teacher).' },
    ],
  }),
  component: () => <ScenarioManagerPage role="teacher"/>,
})
