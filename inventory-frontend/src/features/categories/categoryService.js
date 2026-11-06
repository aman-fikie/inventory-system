import api from '../../api/axios'

const data = (response) => response.data?.data

export const getCategories = async () =>
  data(await api.get('/categories')) ?? []

export const getCategory = async (id) =>
  data(await api.get(`/categories/${id}`))

export const createCategory = async (payload) =>
  api.post('/categories', payload)

export const updateCategory = async (id, payload) =>
  api.put(`/categories/${id}`, payload)

export const deleteCategory = async (id) =>
  api.delete(`/categories/${id}`)