
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import purchaseService from "./purchaseService";

// Reusable async thunk creator
const makeThunk = (name, serviceFunction) =>
  createAsyncThunk(
    `purchases/${name}`,
    async (arg, { rejectWithValue }) => {
      try {
        return await serviceFunction(arg);
      } catch (error) {
        return rejectWithValue(
          error.response?.data?.message ||
          error.response?.data?.errors ||
          error.message ||
          "The request could not be completed."
        );
      }
    }
  );

// Purchase Order actions
export const fetchPurchaseOrders = makeThunk(
  "fetchPurchaseOrders",
  (params) => purchaseService.getPurchaseOrders(params)
);

export const fetchPurchaseOrder = makeThunk(
  "fetchPurchaseOrder",
  (id) => purchaseService.getPurchaseOrder(id)
);

export const createPurchaseOrder = makeThunk(
  "createPurchaseOrder",
  (payload) => purchaseService.createPurchaseOrder(payload)
);

export const updatePurchaseOrder = makeThunk(
  "updatePurchaseOrder",
  ({ id, payload }) =>
    purchaseService.updatePurchaseOrder(id, payload)
);

export const deletePurchaseOrder = makeThunk(
  "deletePurchaseOrder",
  (id) => purchaseService.deletePurchaseOrder(id)
);

export const approvePurchaseOrder = makeThunk(
  "approvePurchaseOrder",
  (id) => purchaseService.approvePurchaseOrder(id)
);

// Goods Receipt actions
export const fetchGoodsReceipts = makeThunk(
  "fetchGoodsReceipts",
  (params) => purchaseService.getGoodsReceipts(params)
);

export const fetchGoodsReceipt = makeThunk(
  "fetchGoodsReceipt",
  (id) => purchaseService.getGoodsReceipt(id)
);

export const createGoodsReceipt = makeThunk(
  "createGoodsReceipt",
  (payload) => purchaseService.createGoodsReceipt(payload)
);

export const postGoodsReceipt = makeThunk(
  "postGoodsReceipt",
  (id) => purchaseService.postGoodsReceipt(id)
);

// Supplier Payment actions
export const fetchSupplierPayments = makeThunk(
  "fetchSupplierPayments",
  (params) => purchaseService.getSupplierPayments(params)
);

export const createSupplierPayment = makeThunk(
  "createSupplierPayment",
  (payload) => purchaseService.createSupplierPayment(payload)
);

// Initial Redux state
const initialState = {
  purchaseOrders: [],
  currentPurchaseOrder: null,

  goodsReceipts: [],
  currentGoodsReceipt: null,

  supplierPayments: [],

  loading: false,
  saving: false,
  error: null,
};

const purchasesSlice = createSlice({
  name: "purchases",
  initialState,

  reducers: {
    clearPurchaseError: (state) => {
      state.error = null;
    },

    clearCurrentPurchaseOrder: (state) => {
      state.currentPurchaseOrder = null;
    },

    clearCurrentGoodsReceipt: (state) => {
      state.currentGoodsReceipt = null;
    },
  },

  extraReducers: (builder) => {
    // Handle list requests
    const listCases = (thunk, stateKey) => {
      builder
        .addCase(thunk.pending, (state) => {
          state.loading = true;
          state.error = null;
        })

        .addCase(thunk.fulfilled, (state, action) => {
          state.loading = false;

          state[stateKey] = Array.isArray(action.payload)
            ? action.payload
            : action.payload?.data ?? [];
        })

        .addCase(thunk.rejected, (state, action) => {
          state.loading = false;
          state.error = action.payload || "Request failed";
        });
    };

    // Handle detail requests
    const detailCases = (thunk, stateKey) => {
      builder
        .addCase(thunk.pending, (state) => {
          state.loading = true;
          state.error = null;
        })

        .addCase(thunk.fulfilled, (state, action) => {
          state.loading = false;

          state[stateKey] =
            action.payload?.data ?? action.payload;
        })

        .addCase(thunk.rejected, (state, action) => {
          state.loading = false;
          state.error = action.payload || "Request failed";
        });
    };

    // Purchase Orders
    listCases(fetchPurchaseOrders, "purchaseOrders");
    detailCases(fetchPurchaseOrder, "currentPurchaseOrder");

    // Goods Receipts
    listCases(fetchGoodsReceipts, "goodsReceipts");
    detailCases(fetchGoodsReceipt, "currentGoodsReceipt");

    // Supplier Payments
    listCases(fetchSupplierPayments, "supplierPayments");

    // Save and mutation requests
    const mutationThunks = [
      createPurchaseOrder,
      updatePurchaseOrder,
      deletePurchaseOrder,
      approvePurchaseOrder,
      createGoodsReceipt,
      postGoodsReceipt,
      createSupplierPayment,
    ];

    mutationThunks.forEach((thunk) => {
      builder
        .addCase(thunk.pending, (state) => {
          state.saving = true;
          state.error = null;
        })

        .addCase(thunk.fulfilled, (state) => {
          state.saving = false;
        })

        .addCase(thunk.rejected, (state, action) => {
          state.saving = false;
          state.error = action.payload || "Request failed";
        });
    });
  },
});

export const {
  clearPurchaseError,
  clearCurrentPurchaseOrder,
  clearCurrentGoodsReceipt,
} = purchasesSlice.actions;

export default purchasesSlice.reducer;
