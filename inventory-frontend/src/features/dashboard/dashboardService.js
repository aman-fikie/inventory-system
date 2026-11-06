import api from '../../api/axios'

export const fetchDashboardData = async () => {
  const requests = {
    products: api.get('/products'),
    customers: api.get('/customers'),
    salesReport: api.get('/reports/sales'),
    lowStock: api.get('/reports/low-stock'),
    recentSales: api.get('/sales'),
  }

  const results = await Promise.allSettled(
    Object.entries(requests).map(async ([key, request]) => {
      const response = await request

      return {
        key,
        data: response.data.data,
      }
    })
  )

  const dashboardData = {}
  const errors = {}

  results.forEach((result, index) => {
    const key = Object.keys(requests)[index]

    if (result.status === 'fulfilled') {
      dashboardData[result.value.key] = result.value.data
    } else {
      const error = result.reason

      errors[key] = {
        status: error.response?.status || null,
        message:
          error.response?.data?.message ||
          error.message ||
          'Unable to load this information.',
      }
    }
  })

  return {
    products: dashboardData.products ?? null,
    customers: dashboardData.customers ?? null,
    salesReport: dashboardData.salesReport ?? null,
    lowStock: dashboardData.lowStock ?? null,
    recentSales: dashboardData.recentSales ?? null,
    errors,
  }
}