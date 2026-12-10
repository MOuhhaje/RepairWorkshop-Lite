import React from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { BrowserRouter } from 'react-router-dom'
import 'bootstrap/dist/css/bootstrap.min.css'
import './style.css'
import './print.css'
import { store } from './store/store'
import App from './App'
import { PreferencesProvider } from './preferences'

createRoot(document.getElementById('root')).render(
  <Provider store={store}>
    <BrowserRouter>
      <PreferencesProvider><App /></PreferencesProvider>
    </BrowserRouter>
  </Provider>,
)
