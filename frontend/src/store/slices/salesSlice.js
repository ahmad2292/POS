import { createSlice } from '@reduxjs/toolkit'

const salesSlice = createSlice({
  name: 'sales',
  initialState: {
    // Keep only UI state that's not handled by RTK Query
  },
  reducers: {
    // Add any UI-specific reducers if needed
  },
})

export default salesSlice.reducer