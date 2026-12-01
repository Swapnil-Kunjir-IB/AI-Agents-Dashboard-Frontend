import { createRootRoute, createRoute, createRouter, Navigate, stripSearchParams } from '@tanstack/react-router';
import { DEFAULT_FILTERS, parseFilters, type Filters } from '@/models';
import { AppShell } from '@/views/layout/AppShell';
import { ErrorScreen } from '@/views/layout/ErrorScreen';
import { ExecutivePage } from '@/views/executive/ExecutivePage';
import { ExplorerPage } from '@/views/explorer/ExplorerPage';
import { OperationsPage } from '@/views/operations/OperationsPage';
import { StyleGuidePage } from '@/views/pages/StyleGuidePage';

/**
 * Global filters live in the URL search params of the root route, so every page shares them and
 * a copied link opens the same view. Defaults are stripped to keep links short.
 */
const rootRoute = createRootRoute({
  validateSearch: (search: Partial<Filters>): Filters => parseFilters(search as Record<string, unknown>),
  search: { middlewares: [stripSearchParams(DEFAULT_FILTERS)] },
  component: AppShell,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute, path: '/',
  component: () => <Navigate to="/executive" search={prev => ({ ...DEFAULT_FILTERS, ...prev })} replace />,
});
const executiveRoute = createRoute({ getParentRoute: () => rootRoute, path: '/executive', component: ExecutivePage });
const operationsRoute = createRoute({ getParentRoute: () => rootRoute, path: '/operations', component: OperationsPage });
const explorerRoute = createRoute({ getParentRoute: () => rootRoute, path: '/explorer', component: ExplorerPage });
const styleGuideRoute = createRoute({ getParentRoute: () => rootRoute, path: '/style-guide', component: StyleGuidePage });

const routeTree = rootRoute.addChildren([indexRoute, executiveRoute, operationsRoute, explorerRoute, styleGuideRoute]);

export const router = createRouter({ routeTree, defaultPreload: 'intent', defaultErrorComponent: ErrorScreen });

declare module '@tanstack/react-router' {
  interface Register { router: typeof router }
}
