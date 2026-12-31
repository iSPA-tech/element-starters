import '@ispa-tech/element-css/all.css'
import { applyTheme, readTheme } from '@ispa-tech/element-core'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './style.css'

// The stored theme, before the first paint.
applyTheme(readTheme())

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
