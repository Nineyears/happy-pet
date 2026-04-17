import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import SettingsPage from './pages/SettingsPage'
import './styles/global.css'

// 根据 hash 决定渲染哪个页面
const hash = window.location.hash

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {hash === '#/settings' ? <SettingsPage /> : <App />}
  </React.StrictMode>
)
