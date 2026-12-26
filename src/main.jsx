import { StrictMode, Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import './fonts.js'
import './index.css'
import Site from './Site.jsx'

const Admin = lazy(() => import('./admin/Admin.jsx'))
const isAdmin = location.pathname.replace(/\/$/, '') === '/admin'

createRoot(document.getElementById('root')).render(
  <StrictMode>{isAdmin ? <Suspense><Admin /></Suspense> : <Site />}</StrictMode>,
)
