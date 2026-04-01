import { configureStore } from '@reduxjs/toolkit'
import { apiSlice } from './api/apiSlice'
import authSlice from './slices/authSlice'
import tenantSlice from './slices/tenantSlice'
import storesSlice from './slices/storesSlice'
import productsSlice from './slices/productsSlice'
import salesSlice from './slices/salesSlice'
import usersSlice from './slices/usersSlice'
import terminalsSlice from './slices/terminalsSlice'
import posSlice from './slices/posSlice'

export const store = configureStore({
  reducer: {
    [apiSlice.reducerPath]: apiSlice.reducer,
    auth: authSlice,
    tenant: tenantSlice,
    stores: storesSlice,
    products: productsSlice,
    sales: salesSlice,
    users: usersSlice,
    terminals: terminalsSlice,
    pos: posSlice,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST'],
      },
    }).concat(apiSlice.middleware),
})

export default store