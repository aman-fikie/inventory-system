import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import salesService from './salesService'

const getMsg = (error) =>
  error.response?.data?.message ||
  error.message ||
  'An unexpected error occurred.'

export const fetchSales = createAsyncThunk(
  'sales/fetchAll',
  async (params = {}, { rejectWithValue }) => {
    try {
      return await salesService.getSales(params)
    } catch (error) {
      return rejectWithValue(getMsg(error))
    }
  }
)

export const fetchSale = createAsyncThunk(
  'sales/fetchOne',
  async (id, { rejectWithValue }) => {
    try {
      return await salesService.getSale(id)
    } catch (error) {
      return rejectWithValue(getMsg(error))
    }
  }
)

export const createSale = createAsyncThunk(
  'sales/create',
  async (payload, { rejectWithValue }) => {
    try {
      return await salesService.createSale(payload)
    } catch (error) {
      return rejectWithValue(getMsg(error))
    }
  }
)

export const voidSale = createAsyncThunk(
  'sales/void',
  async (id, { rejectWithValue }) => {
    try {
      return await salesService.voidSale(id)
    } catch (error) {
      return rejectWithValue(getMsg(error))
    }
  }
)

export const returnSale = createAsyncThunk(
  'sales/return',
  async ({ id, payload }, { rejectWithValue }) => {
    try {
      return await salesService.returnSale(id, payload)
    } catch (error) {
      return rejectWithValue(getMsg(error))
    }
  }
)

const salesSlice = createSlice({
  name: 'sales',
  initialState: {
    sales: [],
    currentSale: null,
    loading: false,
    saving: false,
    error: null,
    success: null,
  },
  reducers: {
    clearSaleError: (state)   => { state.error = null },
    clearSaleSuccess: (state) => { state.success = null },
    clearCurrentSale: (state) => { state.currentSale = null },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSales.pending,  (state) => { state.loading = true;  state.error = null })
      .addCase(fetchSales.fulfilled,(state, action) => { state.loading = false; state.sales = action.payload })
      .addCase(fetchSales.rejected, (state, action) => { state.loading = false; state.error = action.payload })

      .addCase(fetchSale.pending,  (state) => { state.loading = true;  state.error = null })
      .addCase(fetchSale.fulfilled,(state, action) => { state.loading = false; state.currentSale = action.payload })
      .addCase(fetchSale.rejected, (state, action) => { state.loading = false; state.error = action.payload })

      .addCase(createSale.pending,  (state) => { state.saving = true;  state.error = null })
      .addCase(createSale.fulfilled,(state, action) => {
        state.saving = false
        state.sales.unshift(action.payload)
        state.success = 'Sale completed.'
      })
      .addCase(createSale.rejected, (state, action) => { state.saving = false; state.error = action.payload })

      .addCase(voidSale.pending,  (state) => { state.saving = true;  state.error = null })
      .addCase(voidSale.fulfilled,(state, action) => {
        state.saving = false
        state.currentSale = action.payload
        state.sales = state.sales.map((s) =>
          s.id === action.payload?.id ? action.payload : s
        )
        state.success = 'Sale voided.'
      })
      .addCase(voidSale.rejected, (state, action) => { state.saving = false; state.error = action.payload })

      .addCase(returnSale.pending,  (state) => { state.saving = true;  state.error = null })
      .addCase(returnSale.fulfilled,(state, action) => {
        state.saving = false
        state.currentSale = action.payload
        state.success = 'Return posted.'
      })
      .addCase(returnSale.rejected, (state, action) => { state.saving = false; state.error = action.payload })
  },
})

export const { clearSaleError, clearSaleSuccess, clearCurrentSale } = salesSlice.actions
export default salesSlice.reducer
