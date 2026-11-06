
import api from '../../api/axios'

export const getUsers = async (page = 1) => {
  const response = await api.get('/admin/users', {
    params: { page },
  })

  return response.data
}

export const getRoles = async () => {
  const response = await api.get('/admin/roles')
  return response.data.data
}

export const createUser = async (userData) => {
  const response = await api.post('/admin/users', userData)
  return response.data
}

export const updateUser = async (id, userData) => {
  const response = await api.patch(`/admin/users/${id}`, userData)
  return response.data
}
