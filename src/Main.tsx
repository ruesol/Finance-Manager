/// <reference types="vite/client" />

import React from 'react'
import ReactDOM from 'react-dom/client'
import { ClerkProvider } from '@clerk/clerk-react'
import App from './App'
import { ServiceProvider } from './Context/ServiceContext'
import { SettingsProvider } from './Context/SettingsContext'
import './i18n'
import './index.css'

const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY

if (!PUBLISHABLE_KEY) {
  throw new Error("Missing Clerk Publishable Key")
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ClerkProvider publishableKey={PUBLISHABLE_KEY}>
      <SettingsProvider>
        <ServiceProvider>
          <App />
        </ServiceProvider>
      </SettingsProvider>
    </ClerkProvider>
  </React.StrictMode>,
)