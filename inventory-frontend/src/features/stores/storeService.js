import api from "../../api/axios";

const dataOf = (response) => response?.data?.data ?? response?.data;

const storeService = {
  async getStores() {
    const response = await api.get("/stores");
    const value = dataOf(response);
    return Array.isArray(value) ? value : value?.data ?? [];
  },
  async createStore(payload) {
    return dataOf(await api.post("/stores", payload));
  },
  async updateStore(id, payload) {
    return dataOf(await api.put(`/stores/${id}`, payload));
  },
  async getRegisters() {
    const response = await api.get("/registers");
    const value = dataOf(response);
    return Array.isArray(value) ? value : value?.data ?? [];
  },
  async createRegister(payload) {
    return dataOf(await api.post("/registers", payload));
  },
};

export default storeService;
