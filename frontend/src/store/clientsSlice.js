import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import api from '../api'
import { request } from './request'
import { crudCases, initialCrudState, updateItem } from './crudCases'

export const fetchClients = createAsyncThunk('clients/fetchClients', (_, context) =>
  request(async () => (await api.get('/clients')).data, context))

export const updateClient = createAsyncThunk('clients/updateClient', ({ id, values }, context) =>
  request(async () => (await api.put('/clients/' + id, values)).data, context))

export const setClientStatus = createAsyncThunk('clients/setClientStatus', ({ id, active }, context) =>
  request(async () => (await api.patch('/clients/' + id + '/status', { active })).data, context))

const clientsSlice = createSlice({
  name: 'clients',
  initialState: initialCrudState,
  reducers: {},
  extraReducers: builder => crudCases(builder, fetchClients, [
    [updateClient, updateItem],
    [setClientStatus, updateItem],
  ]),
})

export const selectClients = state => state.clients
export default clientsSlice.reducer
