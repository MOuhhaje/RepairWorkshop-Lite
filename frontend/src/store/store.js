import { combineReducers, configureStore } from '@reduxjs/toolkit'
import api from '../api'
import healthReducer from './healthSlice'
import authReducer, { sessionExpired } from './authSlice'
import clientsReducer from './clientsSlice'
import devicesReducer from './devicesSlice'
import partsReducer from './partsSlice'
import repairsReducer from './repairsSlice'

const reducer = combineReducers({
  health: healthReducer, auth: authReducer, clients: clientsReducer,
  devices: devicesReducer, parts: partsReducer, repairs: repairsReducer,
})

export function rootReducer(state, action) {
  const next = reducer(state, action)
  const previousUser = state?.auth.user
  const user = next.auth.user
  // Un changement de compte ou une session expirée ne doit pas conserver les données privées.
  if (previousUser?.id !== user?.id || previousUser?.role !== user?.role) {
    return { ...reducer(undefined, { type: 'app/reset' }), auth: next.auth, health: next.health }
  }
  return next
}

export const store = configureStore({ reducer: rootReducer })

// Une réponse 401 d'une ancienne session ne doit pas déconnecter le nouveau compte.
api.interceptors.request.use(config => {
  config.sessionUser = store.getState().auth.user
  return config
})
api.interceptors.response.use(response => response, error => {
  const user = store.getState().auth.user
  if (error.response?.status === 401 && user && error.config?.sessionUser === user
      && !['/user', '/logout'].includes(error.config.url)) {
    store.dispatch(sessionExpired())
  }
  return Promise.reject(error)
})
