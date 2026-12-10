import { logout } from './authSlice'

export const initialCrudState = {
  items: [], status: 'idle', error: null, requestId: null, mutationId: null,
}

// Cycle de chargement commun aux trois listes, sans changer les actions Redux.
export function crudCases(builder, fetch, mutations) {
  builder
    .addCase(fetch.pending, (state, action) => {
      state.status = 'loading'
      state.error = null
      state.requestId = action.meta.requestId
    })
    .addCase(fetch.fulfilled, (state, action) => {
      if (state.requestId !== action.meta.requestId) return
      state.items = action.payload
      state.status = 'succeeded'
      state.requestId = null
    })
    .addCase(fetch.rejected, (state, action) => {
      if (state.requestId !== action.meta.requestId) return
      state.status = 'failed'
      state.error = action.payload || 'Chargement impossible.'
      state.requestId = null
    })

  for (const [thunk, updateItems] of mutations) {
    builder
      .addCase(thunk.pending, (state, action) => {
        state.mutationId = action.meta.requestId
      })
      .addCase(thunk.fulfilled, (state, action) => {
        if (state.mutationId !== action.meta.requestId) return
        state.items = updateItems(state.items, action.payload)
        state.mutationId = null
      })
      .addCase(thunk.rejected, (state, action) => {
        if (state.mutationId === action.meta.requestId) state.mutationId = null
      })
  }
  builder.addCase(logout.fulfilled, () => initialCrudState)
}

export const addItem = (items, item) => [item, ...items]
export const updateItem = (items, item) => items.map(old => old.id === item.id ? item : old)
export const removeItem = (items, id) => items.filter(item => item.id !== id)
