import { configureStore } from '@reduxjs/toolkit'
import authReducer      from '../features/auth/authSlice'
import supplierReducer  from '../features/suppliers/supplierSlice'
import purchaseReducer  from '../features/purchases/purchaseSlice'
import inventoryReducer from '../features/inventory/inventorySlice'
import salesReducer     from '../features/sales/salesSlice'

export const store = configureStore({
  reducer: {
    auth:      authReducer,
    suppliers: supplierReducer,
    purchases: purchaseReducer,
    inventory: inventoryReducer,
    sales:     salesReducer,
  },
})
