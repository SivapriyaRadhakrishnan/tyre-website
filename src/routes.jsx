/**
 * Route table. Only the homepage is built; the rest are registered so links resolve and
 * each page can be dropped in by replacing its placeholder element.
 *
 * Note: a production host must rewrite unknown paths to /index.html (SPA fallback).
 */
import Home from './pages/Home'
import PagePlaceholder from './pages/PagePlaceholder'

export const routes = [
  { path: '/', element: <Home /> },
  { path: '/products', element: <PagePlaceholder title="Products" /> },
  { path: '/products/:slug', element: <PagePlaceholder title="Product Details" /> },
  { path: '/technology', element: <PagePlaceholder title="Technology" /> },
  { path: '/about', element: <PagePlaceholder title="About" /> },
  { path: '/contact', element: <PagePlaceholder title="Contact" /> },
  { path: '*', element: <PagePlaceholder title="Page not found" /> },
]
