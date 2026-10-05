import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

const legacyToken = localStorage.getItem('token')
const legacyUser = localStorage.getItem('user')

if (!sessionStorage.getItem('token') && legacyToken && legacyUser) {
  sessionStorage.setItem('token', legacyToken)
  sessionStorage.setItem('user', legacyUser)
  localStorage.removeItem('token')
  localStorage.removeItem('user')
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
