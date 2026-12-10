import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import api from '../api'
import { logout } from './authSlice'

const initialState = { items: [], status: 'idle', error: null, requestId: null, mutationId: null }

export const fetchDevices = createAsyncThunk('devices/fetchDevices', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/devices')
    return data
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Une erreur est survenue.')
  }
})

export const createDevice = createAsyncThunk('devices/createDevice', async (values, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/devices', values)
    return data
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Une erreur est survenue.')
  }
})

export const updateDevice = createAsyncThunk('devices/updateDevice', async ({ id, values }, { rejectWithValue }) => {
  try {
    const { data } = await api.put(`/devices/${id}`, values)
    return data
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Une erreur est survenue.')
  }
})

export const deleteDevice = createAsyncThunk('devices/deleteDevice', async (id, { rejectWithValue }) => {
  try {
    await api.delete(`/devices/${id}`)
    return id
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Une erreur est survenue.')
  }
})

const devicesSlice = createSlice({
  name: 'devices',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(fetchDevices.pending, (state, action) => {
        state.status = 'loading'
        state.error = null
        state.requestId = action.meta.requestId
      })
      .addCase(fetchDevices.fulfilled, (state, action) => {
        if (state.requestId !== action.meta.requestId) return
        state.items = action.payload
        state.status = 'succeeded'
        state.requestId = null
      })
      .addCase(fetchDevices.rejected, (state, action) => {
        if (state.requestId !== action.meta.requestId) return
        state.status = 'failed'
        state.error = action.payload || 'Chargement impossible.'
        state.requestId = null
      })
      .addCase(createDevice.pending, (state, action) => {
        state.mutationId = action.meta.requestId
      })
      .addCase(createDevice.fulfilled, (state, action) => {
        if (state.mutationId !== action.meta.requestId) return
        state.items.unshift(action.payload)
        state.mutationId = null
      })
      .addCase(createDevice.rejected, (state, action) => {
        if (state.mutationId === action.meta.requestId) state.mutationId = null
      })
      .addCase(updateDevice.pending, (state, action) => {
        state.mutationId = action.meta.requestId
      })
      .addCase(updateDevice.fulfilled, (state, action) => {
        if (state.mutationId !== action.meta.requestId) return
        state.items = state.items.map(item => item.id === action.payload.id ? action.payload : item)
        state.mutationId = null
      })
      .addCase(updateDevice.rejected, (state, action) => {
        if (state.mutationId === action.meta.requestId) state.mutationId = null
      })
      .addCase(deleteDevice.pending, (state, action) => {
        state.mutationId = action.meta.requestId
      })
      .addCase(deleteDevice.fulfilled, (state, action) => {
        if (state.mutationId !== action.meta.requestId) return
        state.items = state.items.filter(item => item.id !== action.payload)
        state.mutationId = null
      })
      .addCase(deleteDevice.rejected, (state, action) => {
        if (state.mutationId === action.meta.requestId) state.mutationId = null
      })
      .addCase(logout.fulfilled, () => initialState)
  },
})

export const selectDevices = state => state.devices
export default devicesSlice.reducer
