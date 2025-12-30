// Arquivo: src/main.tsx
import { StrictMode } from 'react'
import ReactDOM from 'react-dom/client'
import { 
  Outlet, 
  RouterProvider, 
  createRouter, 
  createRoute, 
  createRootRoute 
} from '@tanstack/react-router'

import { AppLayout } from './components/layout/AppLayout' 

// Sua tela antiga (Dashboard padrão)
import MitScreen from './features/apps/dashboard'

// 1. IMPORTAR O NOVO COMPONENTE DA TV (NOVO)
import TvDashboard from './features/apps/dashboard/TvDashboard'

import './index.css'

const rootRoute = createRootRoute({
  component: () => (
    <AppLayout>
      <Outlet />
    </AppLayout>
  ),
})

// Rota Principal (http://localhost:5175/)
const indexRoute = createRoute({
  path: '/',
  component: MitScreen, 
  getParentRoute: () => rootRoute,
})

// 2. CRIAR A ROTA DA TV (NOVO)
// Isso habilita o endereço: http://localhost:5175/tv
const tvRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/tv', 
  component: TvDashboard,
})

// 3. ADICIONAR A ROTA NA LISTA (NOVO)
const routeConfig = rootRoute.addChildren([
  indexRoute,
  tvRoute, // <--- Adicionei aqui
])

const router = createRouter({ routeTree: routeConfig })

const rootElement = document.getElementById('root')!
if (!rootElement.innerHTML) {
  const root = ReactDOM.createRoot(rootElement)
  root.render(
    <StrictMode>
      <RouterProvider router={router} />
    </StrictMode>,
  )
}