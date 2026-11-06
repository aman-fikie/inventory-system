import api from "../../api/axios";
import { apiList } from "../../utils/format";

const dataOf = (response) => response?.data?.data ?? response?.data;

const posService = {
  async getRegisters() {
    const response = await api.get("/registers");
    return apiList(response.data);
  },

  async getSessions(params = {}) {
    const response = await api.get("/pos-sessions", { params });
    return apiList(response.data);
  },

  async openSession(payload) {
    const response = await api.post("/pos-sessions", payload);
    return dataOf(response);
  },

  async closeSession(id, payload) {
    const response = await api.post(`/pos-sessions/${id}/close`, payload);
    return dataOf(response);
  },
};

export default posService;
