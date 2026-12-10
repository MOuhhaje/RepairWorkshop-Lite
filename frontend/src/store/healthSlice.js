import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import api from '../api'

export const fetchHealth = createAsyncThunk('health/fetch', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/health')
    return data
  } catch {
    return rejectWithValue('Impossible de joindre le serveur Laravel.')
  }
})

const healthSlice = createSlice({
  name: 'health',
  initialState: { data: null, status: 'idle', error: null },
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(fetchHealth.pending, state => {
        state.status = 'loading'
        state.error = null
        state.data = null
      })
      .addCase(fetchHealth.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.data = action.payload
      })
      .addCase(fetchHealth.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload ?? 'Une erreur est survenue.'
      })
  },
})

export const selectHealth = state => state.health
export default healthSlice.reducer
