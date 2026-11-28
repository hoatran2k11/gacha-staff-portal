import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import { isConfigured } from './lib/supabase.js'
import SetupNotice from './pages/SetupNotice.jsx'
import './styles.css'

// HashRouter: GitHub Pages không hỗ trợ rewrite đường dẫn, nên dùng dạng #/trang.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    {isConfigured ? (
      <HashRouter>
        <AuthProvider>
          <App />
        </AuthProvider>
      </HashRouter>
    ) : (
      <SetupNotice />
    )}
  </StrictMode>,
)
