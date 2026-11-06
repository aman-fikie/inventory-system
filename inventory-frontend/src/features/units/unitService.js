import api from '../../api/axios'

const data = (response) => response.data?.data

export const getUnits = async () =>
  data(await api.get('/units')) ?? []

export const getUnit = async (id) =>
  data(await api.get(`/units/${id}`))

export const createUnit = async (payload) =>
  api.post('/units', payload)

export const updateUnit = async (id, payload) =>
  api.put(`/units/${id}`, payload)

export const deleteUnit = async (id) =>
  api.delete(`/units/${id}`)