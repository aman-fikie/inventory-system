import api from '../../api/axios'

const data = (response) => response.data?.data

export const getBrands = async () =>
  data(await api.get('/brands')) ?? []

export const getBrand = async (id) =>
  data(await api.get(`/brands/${id}`))

export const createBrand = async (payload) =>
  api.post('/brands', payload)

export const updateBrand = async (id, payload) =>
  api.put(`/brands/${id}`, payload)

export const deleteBrand = async (id) =>
  api.delete(`/brands/${id}`)