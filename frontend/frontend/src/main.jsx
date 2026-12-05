import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { AppProvider } from './contexts/AppContext'
import { AdminProvider } from './contexts/AdminContext'
import App from './App'
import TooltipManager from './components/TooltipManager'
import './index.css'
import './App.css'
import './pages/customerpages/Auth.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AppProvider>
        <AdminProvider>
          <App />
          <TooltipManager />
        </AdminProvider>
      </AppProvider>
    </BrowserRouter>
  </StrictMode>,
)