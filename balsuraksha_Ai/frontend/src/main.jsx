import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './styles.css'
import { AuthProvider } from './contexts/AuthContext'
import { ToastProvider } from './utils/ToastContext'
import { ChildProvider } from './contexts/ChildContext'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider>
      <ToastProvider>
        <ChildProvider>
          <App />
        </ChildProvider>
      </ToastProvider>
    </AuthProvider>
  </React.StrictMode>,
)
