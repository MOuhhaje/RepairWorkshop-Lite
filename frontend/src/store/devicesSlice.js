import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import api from '../api'
import { request } from './request'
import { crudCases, initialCrudState, addItem, updateItem, removeItem } from './crudCases'

export const fetchDevices = createAsyncThunk('devices/fetchDevices', (_, context) =>
  request(async () => (await api.get('/devices')).data, context))

export const createDevice = createAsyncThunk('devices/createDevice', (values, context) =>
  request(async () => (await api.post('/devices', values)).data, context))

export const updateDevice = createAsyncThunk('devices/updateDevice', ({ id, values }, context) =>
  request(async () => (await api.put('/devices/' + id, values)).data, context))

export const deleteDevice = createAsyncThunk('devices/deleteDevice', (id, context) =>
  request(async () => { await api.delete('/devices/' + id); return id }, context))

const devicesSlice = createSlice({
  name: 'devices',
  initialState: initialCrudState,
  reducers: {},
  extraReducers: builder => crudCases(builder, fetchDevices, [
    [createDevice, addItem],
    [updateDevice, updateItem],
    [deleteDevice, removeItem],
  ]),
})

export const selectDevices = state => state.devices
export default devicesSlice.reducer
