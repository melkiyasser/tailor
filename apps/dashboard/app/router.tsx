import { createRouter, createRootRoute, createRoute } from '@tanstack/react-router'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools'
import { RootLayout } from './routes/__root'
import { DashboardPage } from './routes/index'
import { ApplicationsPage } from './routes/applications/index'
import { ApplicationDetailPage } from './routes/applications/$id'
import { ProfilePage } from './routes/profile'
import { OffersPage } from './routes/offers'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, retry: 1 },
  },
})

const rootRoute = createRootRoute({
  component: () => (
    <QueryClientProvider client={queryClient}>
      <RootLayout />
      <ReactQueryDevtools initialIsOpen={false} />
      <TanStackRouterDevtools router={router} initialIsOpen={false} />
    </QueryClientProvider>
  ),
})

const indexRoute = createRoute({ getParentRoute: () => rootRoute, path: '/', component: DashboardPage })
const applicationsRoute = createRoute({ getParentRoute: () => rootRoute, path: '/applications', component: ApplicationsPage })
const applicationDetailRoute = createRoute({ getParentRoute: () => rootRoute, path: '/applications/$id', component: ApplicationDetailPage })
const profileRoute = createRoute({ getParentRoute: () => rootRoute, path: '/profile', component: ProfilePage })
const offersRoute = createRoute({ getParentRoute: () => rootRoute, path: '/offers', component: OffersPage })

const routeTree = rootRoute.addChildren([indexRoute, applicationsRoute, applicationDetailRoute, profileRoute, offersRoute])

export const router = createRouter({ routeTree })

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
