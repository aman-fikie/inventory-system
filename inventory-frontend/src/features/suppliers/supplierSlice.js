
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import supplierService from "./supplierService";

// Extract a useful error message from Laravel or Axios.
const getErrorMessage = (error) => {
  const data = error.response?.data;

  if (data?.errors) {
    return Object.values(data.errors).flat().join(" ");
  }

  return (
    data?.message ||
    error.message ||
    "An unexpected error occurred."
  );
};

// GET /api/suppliers
export const fetchSuppliers = createAsyncThunk(
  "suppliers/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      const response = await supplierService.getAll();
      return response.data || [];
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

// GET /api/suppliers/{id}
export const fetchSupplierById = createAsyncThunk(
  "suppliers/fetchById",
  async (id, { rejectWithValue }) => {
    try {
      const response = await supplierService.getById(id);
      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

// POST /api/suppliers
export const createSupplier = createAsyncThunk(
  "suppliers/create",
  async (supplierData, { rejectWithValue }) => {
    try {
      const response = await supplierService.create(supplierData);
      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

// PUT /api/suppliers/{id}
export const updateSupplier = createAsyncThunk(
  "suppliers/update",
  async ({ id, supplierData }, { rejectWithValue }) => {
    try {
      const response = await supplierService.update(id, supplierData);
      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

// DELETE /api/suppliers/{id}
export const deleteSupplier = createAsyncThunk(
  "suppliers/delete",
  async (id, { rejectWithValue }) => {
    try {
      await supplierService.delete(id);
      return id;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

const initialState = {
  suppliers: [],
  selectedSupplier: null,

  loading: false,
  detailsLoading: false,
  saving: false,
  deleting: false,

  error: null,
  detailsError: null,
  successMessage: null,
};

const supplierSlice = createSlice({
  name: "suppliers",
  initialState,

  reducers: {
    clearSupplierError(state) {
      state.error = null;
      state.detailsError = null;
    },

    clearSupplierMessage(state) {
      state.successMessage = null;
    },

    clearSelectedSupplier(state) {
      state.selectedSupplier = null;
      state.detailsError = null;
    },
  },

  extraReducers: (builder) => {
    builder

      // Fetch all suppliers
      .addCase(fetchSuppliers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(fetchSuppliers.fulfilled, (state, action) => {
        state.loading = false;
        state.suppliers = action.payload;
      })

      .addCase(fetchSuppliers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Fetch supplier details
      .addCase(fetchSupplierById.pending, (state) => {
        state.detailsLoading = true;
        state.detailsError = null;
        state.selectedSupplier = null;
      })

      .addCase(fetchSupplierById.fulfilled, (state, action) => {
        state.detailsLoading = false;
        state.selectedSupplier = action.payload;
      })

      .addCase(fetchSupplierById.rejected, (state, action) => {
        state.detailsLoading = false;
        state.detailsError = action.payload;
      })

      // Create supplier
      .addCase(createSupplier.pending, (state) => {
        state.saving = true;
        state.error = null;
        state.successMessage = null;
      })

      .addCase(createSupplier.fulfilled, (state, action) => {
        state.saving = false;
        state.suppliers.unshift(action.payload);
        state.successMessage = "Supplier created successfully.";
      })

      .addCase(createSupplier.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })

      // Update supplier
      .addCase(updateSupplier.pending, (state) => {
        state.saving = true;
        state.error = null;
        state.successMessage = null;
      })

      .addCase(updateSupplier.fulfilled, (state, action) => {
        state.saving = false;
        state.selectedSupplier = action.payload;

        state.suppliers = state.suppliers.map((supplier) =>
          supplier.id === action.payload.id
            ? { ...supplier, ...action.payload }
            : supplier
        );

        state.successMessage = "Supplier updated successfully.";
      })

      .addCase(updateSupplier.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })

      // Delete supplier
      .addCase(deleteSupplier.pending, (state) => {
        state.deleting = true;
        state.error = null;
      })

      .addCase(deleteSupplier.fulfilled, (state, action) => {
        state.deleting = false;

        state.suppliers = state.suppliers.filter(
          (supplier) => supplier.id !== action.payload
        );

        state.successMessage = "Supplier deleted successfully.";
      })

      .addCase(deleteSupplier.rejected, (state, action) => {
        state.deleting = false;
        state.error = action.payload;
      });
  },
});

export const {
  clearSupplierError,
  clearSupplierMessage,
  clearSelectedSupplier,
} = supplierSlice.actions;

export default supplierSlice.reducer;
