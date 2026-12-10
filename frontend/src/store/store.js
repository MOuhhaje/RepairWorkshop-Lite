import { configureStore } from '@reduxjs/toolkit'
import healthReducer from './healthSlice'
import authReducer from './authSlice'
import clientsReducer from './clientsSlice'
import devicesReducer from './devicesSlice'
import partsReducer from './partsSlice'
import repairsReducer from './repairsSlice'

export const store = configureStore({
  reducer: { health: healthReducer, auth: authReducer, clients: clientsReducer, devices: devicesReducer, parts: partsReducer, repairs: repairsReducer },
})
