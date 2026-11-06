import api from "../../api/axios";
import { apiList } from "../../utils/format";

const dataOf = (response) => response?.data?.data ?? response?.data;

const salesService = {
  async getSales(params = {}) {
    const response = await api.get("/sales", { params });
    return apiList(response.data);
  },

  async getSale(id) {
    const response = await api.get(`/sales/${id}`);
    return dataOf(response);
  },

  async createSale(payload) {
    const response = await api.post("/sales", payload);
    return dataOf(response);
  },

  async voidSale(id) {
    const response = await api.post(`/sales/${id}/void`);
    return dataOf(response);
  },

  async returnSale(id, payload) {
    const response = await api.post(`/sales/${id}/return`, payload);
    return dataOf(response);
  },
};

export default salesService;
