
import api from "../../api/axios";

const supplierService = {
  // Retrieve all suppliers
  async getAll() {
    const response = await api.get("/suppliers");
    return response.data;
  },

  // Retrieve one supplier with its relationships
  async getById(id) {
    const response = await api.get(`/suppliers/${id}`);
    return response.data;
  },

  // Create a new supplier
  async create(supplierData) {
    const response = await api.post("/suppliers", supplierData);
    return response.data;
  },

  // Update an existing supplier
  async update(id, supplierData) {
    const response = await api.put(`/suppliers/${id}`, supplierData);
    return response.data;
  },

  // Delete a supplier
  async delete(id) {
    const response = await api.delete(`/suppliers/${id}`);
    return response.data;
  },
};

export default supplierService;
