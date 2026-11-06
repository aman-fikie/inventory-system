
import api from "../../api/axios";

const bodyOf = (response) => response?.data ?? response;

const dataOf = (response) => {
  const body = bodyOf(response);
  return body?.data ?? body;
};

const listOf = (response) => {
  const value = dataOf(response);

  if (Array.isArray(value)) return value;
  if (Array.isArray(value?.data)) return value.data;

  return [];
};

const inventoryService = {
  // STOCK LOCATIONS

  async getStockLocations(params = {}) {
    const response = await api.get("/stock-locations", { params });

    return {
      data: listOf(response),
      meta: bodyOf(response)?.data?.meta ??
        bodyOf(response)?.meta ??
        null,
    };
  },

  async getStockLocation(id) {
    const response = await api.get(`/stock-locations/${id}`);
    return dataOf(response);
  },

  async createStockLocation(payload) {
    const response = await api.post("/stock-locations", payload);
    return dataOf(response);
  },

  async updateStockLocation(id, payload) {
    const response = await api.put(`/stock-locations/${id}`, payload);
    return dataOf(response);
  },

  async deleteStockLocation(id) {
    const response = await api.delete(`/stock-locations/${id}`);
    return dataOf(response);
  },

  // STORES

  async getStores() {
    const response = await api.get("/stores");
    return listOf(response);
  },

  // STOCK BALANCES

  async getStockBalances(params = {}) {
    const response = await api.get("/stock-balances", { params });

    return {
      data: listOf(response),
      meta: bodyOf(response)?.data?.meta ??
        bodyOf(response)?.meta ??
        null,
    };
  },

  async getStockTransactions(params = {}) {
    const response = await api.get("/stock-transactions", { params });
    return listOf(response);
  },

  async createAdjustment(payload) {
    const response = await api.post("/stock-adjustments", payload);
    return dataOf(response);
  },

  async createTransfer(payload) {
    const response = await api.post("/stock-transfers", payload);
    return dataOf(response);
  },
};

export default inventoryService;
