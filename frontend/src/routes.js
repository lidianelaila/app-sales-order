/**
 * Application Routes Configuration
 *
 * Defines all protected routes in the application using React lazy loading
 * for code splitting and performance optimization.
 *
 * Each route object contains:
 * - path: URL path for the route
 * - name: Human-readable name for breadcrumbs
 * - element: Lazy-loaded React component
 * - exact: (optional) Requires exact path match
 *
 * @module routes
 */

import React from 'react'

const Home = React.lazy(() => import('./views/home/Home'))
const Clients = React.lazy(() => import('./views/clients/Clients'))
const TransportTypes = React.lazy(() => import('./views/transporttypes/TransportTypes'))
const Items = React.lazy(() => import('./views/Items/Items'))
const SalesOrders = React.lazy(() => import('./views/salesorders/SalesOrders'))
const SalesOrdersCreate = React.lazy(() => import('./views/salesorders/SalesOrdersCreate'))
const SalesOrdersDetails = React.lazy(() => import('./views/salesorders/SalesOrdersDetails'))
const SalesOrdersUpdate = React.lazy(() => import('./views/salesorders/SalesOrdersUpdate'))

/**
 * Array of route configuration objects
 *
 * @type {Array<Object>}
 * @property {string} path - URL path pattern
 * @property {string} name - Display name for breadcrumbs and navigation
 * @property {React.LazyExoticComponent} element - Lazy-loaded component
 * @property {boolean} [exact] - Whether to match path exactly
 *
 * @example
 * // Route renders when URL matches '/dashboard'
 * { path: '/dashboard', name: 'Dashboard', element: Dashboard }
 *
 * @example
 * // Route with exact match required
 * { path: '/base', name: 'Base', element: Cards, exact: true }
 */
export const routes = [
  { path: '/', exact: true, name: 'Home', element: Home },
  { path: '/clients', name: 'Clientes', element: Clients },
  { path: '/transport-types', name: 'Tipos de Transportes', element: TransportTypes },
  { path: '/items', name: 'Itens', element: Items },
  { path: '/sales-orders', name: 'Ordem de Venda', element: SalesOrders },
  { path: '/sales-orders/create', name: 'Criar Ordem de Venda', element: SalesOrdersCreate },
  { path: '/sales-orders/:id', name: 'Detalhes da Ordem de Venda', element: SalesOrdersDetails },
  { path: '/sales-orders/update/:id', name: 'Atualizar Ordem de Venda', element: SalesOrdersUpdate },
]

export default routes
