import api from '../../api/axios'

const data = (response) => response.data?.data

export const getProducts = async () =>
  data(await api.get('/products')) ?? []

export const getProduct = async (id) =>
  data(await api.get(`/products/${id}`))

export const createProduct = async (payload) =>
  api.post('/products', payload)

export const updateProduct = async (id, payload) =>
  api.put(`/products/${id}`, payload)

export const deleteProduct = async (id) =>
  api.delete(`/products/${id}`)

export const getVariants = async (productId) =>
  data(await api.get('/product-variants', {
    params: { product_id: productId },
  })) ?? []

export const createVariant = async (payload) =>
  api.post('/product-variants', payload)

export const updateVariant = async (id, payload) =>
  api.put(`/product-variants/${id}`, payload)

export const deleteVariant = async (id) =>
  api.delete(`/product-variants/${id}`)