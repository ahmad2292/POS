import { createSlice } from '@reduxjs/toolkit'

const tenantSlice = createSlice({
  name: 'tenant',
  initialState: {
    // Keep only UI state that's not handled by RTK Query
  },
  reducers: {
    // Add any UI-specific reducers if needed
  },
})

export default tenantSlice.reducer