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
import TvDashboard from './features/apps/dashboard/TvDashboard'

import './index.css'

const rootRoute = createRootRoute({
  component: () => (
    <AppLayout>
      <Outlet />
    </AppLayout>
  ),
})

// ✅ ROTA ÚNICA — HOME
const indexRoute = createRoute({
  path: '/',
  getParentRoute: () => rootRoute,
  component: TvDashboard,
})

const routeConfig = rootRoute.addChildren([
  indexRoute,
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
