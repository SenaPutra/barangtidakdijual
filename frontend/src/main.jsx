import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

// Cool console message
console.log(
  "%cFrom BABITAMPAN with Love",
  "background: #dc2626; color: white; font-size: 20px; font-weight: bold; padding: 10px 20px; border-radius: 8px; border: 2px solid white; text-shadow: 2px 2px 0px rgba(0,0,0,0.2);"
);

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
