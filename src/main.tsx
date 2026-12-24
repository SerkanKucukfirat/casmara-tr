import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import '@fontsource-variable/ysabeau/wght.css'
import '@fontsource-variable/ysabeau/wght-italic.css'
import '@fontsource-variable/hanken-grotesk/wght.css'
import './styles.css'
import './theme.css'
import './home.css'
import './inner.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
