import { createSlice } from '@reduxjs/toolkit'

const posSlice = createSlice({
  name: 'pos',
  initialState: {
    cart: [],
    customer: null,
    paymentMethod: 'cash',
    amountPaid: 0,
    discount: 0,
    tax: 0,
    isProcessing: false,
    currentTerminal: null,
  },
  reducers: {
    addToCart: (state, action) => {
      const product = action.payload
      const existingItem = state.cart.find(item => item.id === product.id)
      
      if (existingItem) {
        existingItem.quantity += 1
        existingItem.total = existingItem.quantity * existingItem.price
      } else {
        state.cart.push({
          ...product,
          quantity: 1,
          total: product.price
        })
      }
    },
    
    removeFromCart: (state, action) => {
      const productId = action.payload
      state.cart = state.cart.filter(item => item.id !== productId)
    },
    
    updateCartItemQuantity: (state, action) => {
      const { productId, quantity } = action.payload
      const item = state.cart.find(item => item.id === productId)
      
      if (item) {
        if (quantity <= 0) {
          state.cart = state.cart.filter(item => item.id !== productId)
        } else {
          item.quantity = quantity
          item.total = item.quantity * item.price
        }
      }
    },
    
    clearCart: (state) => {
      state.cart = []
      state.customer = null
      state.amountPaid = 0
      state.discount = 0
    },
    
    setCustomer: (state, action) => {
      state.customer = action.payload
    },
    
    setPaymentMethod: (state, action) => {
      state.paymentMethod = action.payload
    },
    
    setAmountPaid: (state, action) => {
      state.amountPaid = action.payload
    },
    
    setDiscount: (state, action) => {
      state.discount = action.payload
    },
    
    setTax: (state, action) => {
      state.tax = action.payload
    },
    
    setProcessing: (state, action) => {
      state.isProcessing = action.payload
    },
    
    setCurrentTerminal: (state, action) => {
      state.currentTerminal = action.payload
    },
    
    applyDiscount: (state, action) => {
      const { type, value } = action.payload
      const subtotal = state.cart.reduce((sum, item) => sum + item.total, 0)
      
      if (type === 'percentage') {
        state.discount = (subtotal * value) / 100
      } else {
        state.discount = value
      }
    },
    
    calculateTax: (state, action) => {
      const taxRate = action.payload || 0
      const subtotal = state.cart.reduce((sum, item) => sum + item.total, 0)
      const discountedSubtotal = subtotal - state.discount
      state.tax = (discountedSubtotal * taxRate) / 100
    },
  },
})

export const {
  addToCart,
  removeFromCart,
  updateCartItemQuantity,
  clearCart,
  setCustomer,
  setPaymentMethod,
  setAmountPaid,
  setDiscount,
  setTax,
  setProcessing,
  setCurrentTerminal,
  applyDiscount,
  calculateTax,
} = posSlice.actions

// Selectors
export const selectCartTotal = (state) => {
  const subtotal = state.pos.cart.reduce((sum, item) => sum + item.total, 0)
  return subtotal - state.pos.discount + state.pos.tax
}

export const selectCartSubtotal = (state) => {
  return state.pos.cart.reduce((sum, item) => sum + item.total, 0)
}

export const selectCartItemCount = (state) => {
  return state.pos.cart.reduce((sum, item) => sum + item.quantity, 0)
}

export const selectChange = (state) => {
  const total = selectCartTotal(state)
  return Math.max(0, state.pos.amountPaid - total)
}

export default posSlice.reducer