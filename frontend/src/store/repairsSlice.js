import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import api from '../api'
import { logout } from './authSlice'

const initialState = {
  items: [], status: 'idle', error: null, requestId: null,
  selected: null, detailStatus: 'idle', detailError: null, detailRequestId: null,
  mutationId: null,
}

const message = error => error.response?.data?.message || 'Impossible de joindre le serveur.'

export const fetchRepairs = createAsyncThunk('repairs/fetchRepairs', async (_, { rejectWithValue }) => {
  try { return (await api.get('/repairs')).data }
  catch (error) { return rejectWithValue(message(error)) }
})

export const fetchRepair = createAsyncThunk('repairs/fetchRepair', async (id, { rejectWithValue }) => {
  try { return (await api.get('/repairs/' + id)).data }
  catch (error) { return rejectWithValue(message(error)) }
})

export const createRepair = createAsyncThunk('repairs/createRepair', async (values, { rejectWithValue }) => {
  try { return (await api.post('/repairs', values)).data }
  catch (error) { return rejectWithValue(message(error)) }
})

export const changeRepair = createAsyncThunk('repairs/changeRepair', async ({ id, action, values = {} }, { rejectWithValue }) => {
  try { return (await api.post('/repairs/' + id + '/' + action, values)).data }
  catch (error) { return rejectWithValue(message(error)) }
})

const repairsSlice = createSlice({
  name: 'repairs',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(fetchRepairs.pending, (state, action) => {
        state.status = 'loading'
        state.error = null
        state.requestId = action.meta.requestId
      })
      .addCase(fetchRepairs.fulfilled, (state, action) => {
        if (state.requestId !== action.meta.requestId) return
        state.items = action.payload
        state.status = 'succeeded'
        state.requestId = null
      })
      .addCase(fetchRepairs.rejected, (state, action) => {
        if (state.requestId !== action.meta.requestId) return
        state.status = 'failed'
        state.error = action.payload
        state.requestId = null
      })
      .addCase(fetchRepair.pending, (state, action) => {
        state.selected = null
        state.detailStatus = 'loading'
        state.detailError = null
        state.detailRequestId = action.meta.requestId
      })
      .addCase(fetchRepair.fulfilled, (state, action) => {
        if (state.detailRequestId !== action.meta.requestId) return
        state.selected = action.payload
        state.detailStatus = 'succeeded'
        state.detailRequestId = null
      })
      .addCase(fetchRepair.rejected, (state, action) => {
        if (state.detailRequestId !== action.meta.requestId) return
        state.detailStatus = 'failed'
        state.detailError = action.payload
        state.detailRequestId = null
      })

    for (const thunk of [createRepair, changeRepair]) {
      builder
        .addCase(thunk.pending, (state, action) => { state.mutationId = action.meta.requestId })
        .addCase(thunk.fulfilled, (state, action) => {
          if (state.mutationId !== action.meta.requestId) return
          const item = action.payload
          state.items = state.items.some(row => row.id === item.id)
            ? state.items.map(row => row.id === item.id ? item : row)
            : [item, ...state.items]
          if (state.selected?.id === item.id) state.selected = item
          state.mutationId = null
        })
        .addCase(thunk.rejected, (state, action) => {
          if (state.mutationId === action.meta.requestId) state.mutationId = null
        })
    }
    builder.addCase(logout.fulfilled, () => initialState)
  },
})

export const selectRepairs = state => state.repairs
export default repairsSlice.reducer
