import api from "../../api/axios";

const dataOf = (response) => response?.data?.data ?? response?.data;

const reportService = {
  async sales(params = {}) {
    return dataOf(await api.get("/reports/sales", { params }));
  },

  async lowStock(params = {}) {
    return dataOf(await api.get("/reports/low-stock", { params }));
  },

  async cashReconciliation(params = {}) {
    return dataOf(await api.get("/reports/cash-reconciliation", { params }));
  },

  async inventory(params = {}) {
    return dataOf(await api.get("/reports/inventory", { params }));
  },

  async procurement(params = {}) {
    return dataOf(await api.get("/reports/procurement", { params }));
  },

  async financial(params = {}) {
    return dataOf(await api.get("/reports/financial", { params }));
  },
};

export default reportService;
