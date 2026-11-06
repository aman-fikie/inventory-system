import api from "../../api/axios";
import { apiList } from "../../utils/format";

const dataOf = (response) => response?.data?.data ?? response?.data;

const customerService = {
  async getCustomers(params = {}) {
    const response = await api.get("/customers", { params });
    return apiList(response.data);
  },

  async getCustomer(id) {
    const response = await api.get(`/customers/${id}`);
    return dataOf(response);
  },

  async createCustomer(payload) {
    const response = await api.post("/customers", payload);
    return dataOf(response);
  },

  async updateCustomer(id, payload) {
    const response = await api.put(`/customers/${id}`, payload);
    return dataOf(response);
  },

  async deleteCustomer(id) {
    const response = await api.delete(`/customers/${id}`);
    return dataOf(response);
  },
};

export default customerService;
