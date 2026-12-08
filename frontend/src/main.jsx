import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { BrowserRouter } from 'react-router-dom'
import StoreContextProvider from './context/StoreContext.jsx'
import { AuthProvider } from './context/AuthContext.jsx' // 👈 add this import
import { ThemeProvider } from './context/ThemeContext.jsx'
import { SettingsProvider } from './context/SettingsContext.jsx'

ReactDOM.createRoot(document.getElementById('root')).render(
<BrowserRouter>
  <ThemeProvider>
    <AuthProvider>
      <SettingsProvider>
        <StoreContextProvider>
          <App />
        </StoreContextProvider>
      </SettingsProvider>
    </AuthProvider>
  </ThemeProvider>
</BrowserRouter>
)