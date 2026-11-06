
import api from "../../api/axios";

/**
 * Extract the response body from Axios.
 *
 * Supports:
 * { data: [...] }
 * { data: { data: [...] } }
 * { message: "...", data: [...] }
 */
const responseBody = (response) => {
  return response?.data ?? response;
};

/**
 * Extract a list from common Laravel API response structures.
 */
const listOf = (response) => {
  let value = responseBody(response);

  // Direct array
  if (Array.isArray(value)) {
    return value;
  }

  // Laravel resource collection: { data: [...] }
  if (Array.isArray(value?.data)) {
    return value.data;
  }

  // Nested response: { data: { data: [...] } }
  if (Array.isArray(value?.data?.data)) {
    return value.data.data;
  }

  return [];
};

/**
 * Extract a single resource from an API response.
 */
const dataOf = (response) => {
  const body = responseBody(response);

  if (body?.data !== undefined) {
    return body.data;
  }

  return body;
};

/**
 * Extract pagination metadata when available.
 */
const metaOf = (response) => {
  const body = responseBody(response);

  return (
    body?.meta ??
    body?.data?.meta ??
    null
  );
};

const purchaseService = {
  // --------------------------------------------------
  // PURCHASE ORDERS
  // --------------------------------------------------

  async getPurchaseOrders(params = {}) {
    const response = await api.get("/purchase-orders", { params });

    return {
      data: listOf(response),
      meta: metaOf(response),
    };
  },

  async getPurchaseOrder(id) {
    const response = await api.get(`/purchase-orders/${id}`);

    return dataOf(response);
  },

  async createPurchaseOrder(payload) {
    const response = await api.post("/purchase-orders", payload);

    return dataOf(response);
  },

  async updatePurchaseOrder(id, payload) {
    const response = await api.put(
      `/purchase-orders/${id}`,
      payload
    );

    return dataOf(response);
  },

  async deletePurchaseOrder(id) {
    const response = await api.delete(`/purchase-orders/${id}`);

    return dataOf(response);
  },

  async approvePurchaseOrder(id) {
    const response = await api.post(
      `/purchase-orders/${id}/approve`
    );

    return dataOf(response);
  },

  async getReceivableItems(purchaseOrderId) {
    const response = await api.get(
      `/purchase-orders/${purchaseOrderId}/receivable-items`
    );

    return dataOf(response);
  },

  // --------------------------------------------------
  // SUPPLIERS
  // --------------------------------------------------

  async getSuppliers(params = {}) {
    const response = await api.get("/suppliers", { params });

    return listOf(response);
  },

  // --------------------------------------------------
  // STORES
  // --------------------------------------------------

  async getStores(params = {}) {
    const response = await api.get("/stores", { params });

    return listOf(response);
  },

  // --------------------------------------------------
  // STOCK LOCATIONS
  // --------------------------------------------------

  async getStockLocations(params = {}) {
    const response = await api.get("/stock-locations", { params });

    return listOf(response);
  },

  // --------------------------------------------------
  // PRODUCT VARIANTS
  // --------------------------------------------------

  async getProductVariants(params = {}) {
    const response = await api.get("/product-variants", { params });

    return listOf(response);
  },

  // --------------------------------------------------
  // GOODS RECEIPTS
  // --------------------------------------------------

  async getGoodsReceipts(params = {}) {
    const response = await api.get("/goods-receipts", { params });

    return listOf(response);
  },

  async getGoodsReceipt(id) {
    const response = await api.get(`/goods-receipts/${id}`);

    return dataOf(response);
  },

  async createGoodsReceipt(payload) {
    const response = await api.post("/goods-receipts", payload);

    return dataOf(response);
  },

  async postGoodsReceipt(id) {
    const response = await api.post(
      `/goods-receipts/${id}/post`
    );

    return dataOf(response);
  },

  // --------------------------------------------------
  // SUPPLIER PAYMENTS
  // --------------------------------------------------

  async getSupplierPayments(params = {}) {
    const response = await api.get("/supplier-payments", { params });

    return listOf(response);
  },

  async createSupplierPayment(payload) {
    const response = await api.post(
      "/supplier-payments",
      payload
    );

    return dataOf(response);
  },
};

export default purchaseService;
