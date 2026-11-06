
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import inventoryService from "./inventoryService";

// Helper: extract a readable error message from Axios/Laravel responses
const getErrorMessage = (error) => {
  return (
    error.response?.data?.message ||
    error.message ||
    "Something went wrong. Please try again."
  );
};

// Fetch stock locations
export const fetchStockLocations = createAsyncThunk(
  "inventory/fetchStockLocations",
  async (filters = {}, { rejectWithValue }) => {
    try {
      return await inventoryService.getStockLocations(filters);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

// Fetch one stock location
export const fetchStockLocationById = createAsyncThunk(
  "inventory/fetchStockLocationById",
  async (id, { rejectWithValue }) => {
    try {
      return await inventoryService.getStockLocation(id);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

// Create stock location
export const createStockLocation = createAsyncThunk(
  "inventory/createStockLocation",
  async (payload, { rejectWithValue }) => {
    try {
      return await inventoryService.createStockLocation(payload);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

// Update stock location
export const updateStockLocation = createAsyncThunk(
  "inventory/updateStockLocation",
  async ({ id, payload }, { rejectWithValue }) => {
    try {
      return await inventoryService.updateStockLocation(id, payload);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

// Delete stock location
export const deleteStockLocation = createAsyncThunk(
  "inventory/deleteStockLocation",
  async (id, { rejectWithValue }) => {
    try {
      await inventoryService.deleteStockLocation(id);
      return id;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

// Fetch stock balances
export const fetchStockBalances = createAsyncThunk(
  "inventory/fetchStockBalances",
  async (filters = {}, { rejectWithValue }) => {
    try {
      return await inventoryService.getStockBalances(filters);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

// Fetch stores
export const fetchStores = createAsyncThunk(
  "inventory/fetchStores",
  async (_, { rejectWithValue }) => {
    try {
      return await inventoryService.getStores();
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

const initialState = {
  stockLocations: [],
  stockBalances: [],
  stores: [],
  selectedStockLocation: null,

  loading: false,
  locationsLoading: false,
  balancesLoading: false,
  storesLoading: false,

  error: null,
  success: false,
};

const inventorySlice = createSlice({
  name: "inventory",
  initialState,

  reducers: {
    clearInventoryError: (state) => {
      state.error = null;
    },

    clearInventorySuccess: (state) => {
      state.success = false;
    },

    clearSelectedStockLocation: (state) => {
      state.selectedStockLocation = null;
    },

    setSelectedStockLocation: (state, action) => {
      state.selectedStockLocation = action.payload;
    },
  },

  extraReducers: (builder) => {
    builder

      // Fetch stock locations
      .addCase(fetchStockLocations.pending, (state) => {
        state.locationsLoading = true;
        state.error = null;
      })
      .addCase(fetchStockLocations.fulfilled, (state, action) => {
        state.locationsLoading = false;
        state.stockLocations = action.payload;
      })
      .addCase(fetchStockLocations.rejected, (state, action) => {
        state.locationsLoading = false;
        state.error = action.payload;
      })

      // Fetch one stock location
      .addCase(fetchStockLocationById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchStockLocationById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedStockLocation = action.payload;
      })
      .addCase(fetchStockLocationById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Create stock location
      .addCase(createStockLocation.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(createStockLocation.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;

        if (action.payload) {
          state.stockLocations.unshift(action.payload);
        }
      })
      .addCase(createStockLocation.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Update stock location
      .addCase(updateStockLocation.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(updateStockLocation.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;

        const updatedLocation = action.payload;
        const index = state.stockLocations.findIndex(
          (location) => location.id === updatedLocation?.id
        );

        if (index !== -1) {
          state.stockLocations[index] = updatedLocation;
        }

        if (
          state.selectedStockLocation?.id === updatedLocation?.id
        ) {
          state.selectedStockLocation = updatedLocation;
        }
      })
      .addCase(updateStockLocation.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Delete stock location
      .addCase(deleteStockLocation.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(deleteStockLocation.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;

        state.stockLocations = state.stockLocations.filter(
          (location) => location.id !== action.payload
        );

        if (state.selectedStockLocation?.id === action.payload) {
          state.selectedStockLocation = null;
        }
      })
      .addCase(deleteStockLocation.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Fetch stock balances
      .addCase(fetchStockBalances.pending, (state) => {
        state.balancesLoading = true;
        state.error = null;
      })
      .addCase(fetchStockBalances.fulfilled, (state, action) => {
        state.balancesLoading = false;
        state.stockBalances = action.payload;
      })
      .addCase(fetchStockBalances.rejected, (state, action) => {
        state.balancesLoading = false;
        state.error = action.payload;
      })

      // Fetch stores
      .addCase(fetchStores.pending, (state) => {
        state.storesLoading = true;
        state.error = null;
      })
      .addCase(fetchStores.fulfilled, (state, action) => {
        state.storesLoading = false;
        state.stores = action.payload;
      })
      .addCase(fetchStores.rejected, (state, action) => {
        state.storesLoading = false;
        state.error = action.payload;
      });
  },
});

export const {
  clearInventoryError,
  clearInventorySuccess,
  clearSelectedStockLocation,
  setSelectedStockLocation,
} = inventorySlice.actions;

export default inventorySlice.reducer;
