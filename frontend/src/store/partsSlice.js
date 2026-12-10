import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import api from '../api'
import { logout } from './authSlice'

const initialState = { items: [], status: 'idle', error: null, requestId: null, mutationId: null }

export const fetchParts = createAsyncThunk('parts/fetchParts', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/parts')
    return data
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Une erreur est survenue.')
  }
})

export const createPart = createAsyncThunk('parts/createPart', async (values, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/parts', values)
    return data
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Une erreur est survenue.')
  }
})

export const updatePart = createAsyncThunk('parts/updatePart', async ({ id, values }, { rejectWithValue }) => {
  try {
    const { data } = await api.put(`/parts/${id}`, values)
    return data
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Une erreur est survenue.')
  }
})

export const deletePart = createAsyncThunk('parts/deletePart', async (id, { rejectWithValue }) => {
  try {
    await api.delete(`/parts/${id}`)
    return id
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Une erreur est survenue.')
  }
})

const partsSlice = createSlice({
  name: 'parts',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(fetchParts.pending, (state, action) => {
        state.status = 'loading'
        state.error = null
        state.requestId = action.meta.requestId
      })
      .addCase(fetchParts.fulfilled, (state, action) => {
        if (state.requestId !== action.meta.requestId) return
        state.items = action.payload
        state.status = 'succeeded'
        state.requestId = null
      })
      .addCase(fetchParts.rejected, (state, action) => {
        if (state.requestId !== action.meta.requestId) return
        state.status = 'failed'
        state.error = action.payload || 'Chargement impossible.'
        state.requestId = null
      })
      .addCase(createPart.pending, (state, action) => {
        state.mutationId = action.meta.requestId
      })
      .addCase(createPart.fulfilled, (state, action) => {
        if (state.mutationId !== action.meta.requestId) return
        state.items.unshift(action.payload)
        state.mutationId = null
      })
      .addCase(createPart.rejected, (state, action) => {
        if (state.mutationId === action.meta.requestId) state.mutationId = null
      })
      .addCase(updatePart.pending, (state, action) => {
        state.mutationId = action.meta.requestId
      })
      .addCase(updatePart.fulfilled, (state, action) => {
        if (state.mutationId !== action.meta.requestId) return
        state.items = state.items.map(item => item.id === action.payload.id ? action.payload : item)
        state.mutationId = null
      })
      .addCase(updatePart.rejected, (state, action) => {
        if (state.mutationId === action.meta.requestId) state.mutationId = null
      })
      .addCase(deletePart.pending, (state, action) => {
        state.mutationId = action.meta.requestId
      })
      .addCase(deletePart.fulfilled, (state, action) => {
        if (state.mutationId !== action.meta.requestId) return
        state.items = state.items.filter(item => item.id !== action.payload)
        state.mutationId = null
      })
      .addCase(deletePart.rejected, (state, action) => {
        if (state.mutationId === action.meta.requestId) state.mutationId = null
      })
      .addCase(logout.fulfilled, () => initialState)
  },
})

export const selectParts = state => state.parts
export default partsSlice.reducer
