import { createSlice } from '@reduxjs/toolkit'

const terminalsSlice = createSlice({
  name: 'terminals',
  initialState: {
    selectedTerminal: null,
  },
  reducers: {
    setSelectedTerminal: (state, action) => {
      state.selectedTerminal = action.payload
    },
    clearSelectedTerminal: (state) => {
      state.selectedTerminal = null
    },
  },
})

export const { setSelectedTerminal, clearSelectedTerminal } = terminalsSlice.actions
export default terminalsSlice.reducer