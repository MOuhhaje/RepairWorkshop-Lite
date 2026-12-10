import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import api from '../api'
import { request } from './request'
import { crudCases, initialCrudState, addItem, updateItem, removeItem } from './crudCases'

export const fetchParts = createAsyncThunk('parts/fetchParts', (_, context) =>
  request(async () => (await api.get('/parts')).data, context))

export const createPart = createAsyncThunk('parts/createPart', (values, context) =>
  request(async () => (await api.post('/parts', values)).data, context))

export const updatePart = createAsyncThunk('parts/updatePart', ({ id, values }, context) =>
  request(async () => (await api.put('/parts/' + id, values)).data, context))

export const deletePart = createAsyncThunk('parts/deletePart', (id, context) =>
  request(async () => { await api.delete('/parts/' + id); return id }, context))

const partsSlice = createSlice({
  name: 'parts',
  initialState: initialCrudState,
  reducers: {},
  extraReducers: builder => crudCases(builder, fetchParts, [
    [createPart, addItem],
    [updatePart, updateItem],
    [deletePart, removeItem],
  ]),
})

export const selectParts = state => state.parts
export default partsSlice.reducer
