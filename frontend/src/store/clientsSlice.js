import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import api from '../api'
import { logout } from './authSlice'

const initialState = { items: [], status: 'idle', error: null, requestId: null, mutationId: null }

export const fetchClients = createAsyncThunk('clients/fetchClients', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/clients')
    return data
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Une erreur est survenue.')
  }
})

export const updateClient = createAsyncThunk('clients/updateClient', async ({ id, values }, { rejectWithValue }) => {
  try {
    const { data } = await api.put(`/clients/${id}`, values)
    return data
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Une erreur est survenue.')
  }
})

const clientsSlice = createSlice({
  name: 'clients',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(fetchClients.pending, (state, action) => {
        state.status = 'loading'
        state.error = null
        state.requestId = action.meta.requestId
      })
      .addCase(fetchClients.fulfilled, (state, action) => {
        if (state.requestId !== action.meta.requestId) return
        state.items = action.payload
        state.status = 'succeeded'
        state.requestId = null
      })
      .addCase(fetchClients.rejected, (state, action) => {
        if (state.requestId !== action.meta.requestId) return
        state.status = 'failed'
        state.error = action.payload || 'Chargement impossible.'
        state.requestId = null
      })
      .addCase(updateClient.pending, (state, action) => {
        state.mutationId = action.meta.requestId
      })
      .addCase(updateClient.fulfilled, (state, action) => {
        if (state.mutationId !== action.meta.requestId) return
        state.items = state.items.map(item => item.id === action.payload.id ? action.payload : item)
        state.mutationId = null
      })
      .addCase(updateClient.rejected, (state, action) => {
        if (state.mutationId === action.meta.requestId) state.mutationId = null
      })
      .addCase(logout.fulfilled, () => initialState)
  },
})

export const selectClients = state => state.clients
export default clientsSlice.reducer
