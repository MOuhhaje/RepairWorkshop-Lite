import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import api from '../api'

export const fetchUser = createAsyncThunk('auth/fetchUser', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/user')
    return data
  } catch (error) {
    if (error.response?.status === 401) return null
    return rejectWithValue('Impossible de vérifier la session.')
  }
})

export const logout = createAsyncThunk('auth/logout', async (_, { rejectWithValue }) => {
  try {
    await api.post('/logout')
  } catch (error) {
    if (error.response?.status !== 401) {
      return rejectWithValue('Déconnexion impossible. Réessayez.')
    }
  }
})

const authSlice = createSlice({
  name: 'auth',
  initialState: { user: null, status: 'idle', error: null, loggingOut: false, requestId: null },
  reducers: {
    sessionExpired: () => ({ user: null, status: 'succeeded', error: null, loggingOut: false, requestId: null }),
  },
  extraReducers: builder => {
    builder
      .addCase(fetchUser.pending, (state, action) => {
        state.requestId = action.meta.requestId
        state.status = 'loading'
        state.error = null
      })
      .addCase(fetchUser.fulfilled, (state, action) => {
        if (state.requestId !== action.meta.requestId) return
        state.requestId = null
        state.status = 'succeeded'
        state.user = action.payload
      })
      .addCase(fetchUser.rejected, (state, action) => {
        if (state.requestId !== action.meta.requestId) return
        state.requestId = null
        state.status = 'failed'
        state.error = action.payload
        state.user = null
      })
      .addCase(logout.pending, state => {
        state.loggingOut = true
        state.error = null
      })
      .addCase(logout.fulfilled, state => {
        state.loggingOut = false
        state.user = null
        state.requestId = null
        state.status = 'succeeded'
        state.error = null
      })
      .addCase(logout.rejected, (state, action) => {
        state.loggingOut = false
        state.error = action.payload
      })
  },
})

export const { sessionExpired } = authSlice.actions
export const selectAuth = state => state.auth
export const homeForRole = role => ({ gerant: '/dashboard', technicien: '/repairs', client: '/my-repairs' })[role] || '/403'
export default authSlice.reducer
