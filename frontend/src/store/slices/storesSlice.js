import { createSlice } from '@reduxjs/toolkit'

const storesSlice = createSlice({
  name: 'stores',
  initialState: {
    selectedStore: null,
  },
  reducers: {
    setSelectedStore: (state, action) => {
      state.selectedStore = action.payload
    },
    clearSelectedStore: (state) => {
      state.selectedStore = null
    },
  },
})

export const { setSelectedStore, clearSelectedStore } = storesSlice.actions
export default storesSlice.reducer