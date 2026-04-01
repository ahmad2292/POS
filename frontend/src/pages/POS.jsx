import React, { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useGetProductsQuery, useSearchByBarcodeQuery, useCreateSaleMutation } from '../store/api/apiSlice'
import { 
  addToCart, 
  removeFromCart, 
  updateCartItemQuantity, 
  clearCart, 
  setPaymentMethod, 
  setAmountPaid,
  selectCartTotal,
  selectCartSubtotal,
  selectChange
} from '../store/slices/posSlice'
import RoleBasedLayout from '../components/layout/RoleBasedLayout'
import { Search, Plus, Minus, Trash2, CreditCard, DollarSign } from 'lucide-react'
import toast from 'react-hot-toast'

export default function POS() {
  const dispatch = useDispatch()
  const { data: products = [] } = useGetProductsQuery()
  const { cart, paymentMethod, amountPaid } = useSelector(state => state.pos)
  const { user } = useSelector(state => state.auth)
  const cartTotal = useSelector(selectCartTotal)
  const cartSubtotal = useSelector(selectCartSubtotal)
  const change = useSelector(selectChange)
  const [createSale] = useCreateSaleMutation()
  
  const [searchTerm, setSearchTerm] = useState('')
  const [barcodeInput, setBarcodeInput] = useState('')
  const [showPayment, setShowPayment] = useState(false)
  const [skipBarcodeQuery, setSkipBarcodeQuery] = useState(true)
  
  const { data: barcodeProduct } = useSearchByBarcodeQuery(barcodeInput, {
    skip: skipBarcodeQuery || !barcodeInput
  })

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.sku?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleBarcodeSearch = async (e) => {
    e.preventDefault()
    if (barcodeInput.trim()) {
      setSkipBarcodeQuery(false)
      // The query will run automatically and we'll handle the result in useEffect
    }
  }
  
  // Handle barcode search result
  React.useEffect(() => {
    if (barcodeProduct && !skipBarcodeQuery) {
      dispatch(addToCart(barcodeProduct))
      setBarcodeInput('')
      setSkipBarcodeQuery(true)
      toast.success('Product added to cart')
    }
  }, [barcodeProduct, skipBarcodeQuery, dispatch])

  const handleAddToCart = (product) => {
    dispatch(addToCart(product))
    toast.success(`${product.name} added to cart`)
  }

  const handleQuantityChange = (productId, quantity) => {
    dispatch(updateCartItemQuantity({ productId, quantity }))
  }

  const handleRemoveFromCart = (productId) => {
    dispatch(removeFromCart(productId))
  }

  const handleProcessSale = async () => {
    if (cart.length === 0) {
      toast.error('Cart is empty')
      return
    }

    if (paymentMethod === 'cash' && amountPaid < cartTotal) {
      toast.error('Insufficient payment amount')
      return
    }

    const saleData = {
      store_id: user.store_id,
      terminal_id: 'web-terminal', // You might want to implement proper terminal management
      items: cart.map(item => ({
        product_id: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        total: item.total
      })),
      subtotal: cartSubtotal,
      tax: 0, // You can implement tax calculation
      total: cartTotal,
      payment_info: {
        method: paymentMethod,
        amount_paid: paymentMethod === 'cash' ? amountPaid : cartTotal,
        change: paymentMethod === 'cash' ? change : 0
      }
    }

    try {
      await createSale(saleData).unwrap()
      dispatch(clearCart())
      setShowPayment(false)
      toast.success('Sale completed successfully!')
    } catch (error) {
      toast.error(error.data?.error || 'Failed to process sale')
    }
  }

  return (
    <RoleBasedLayout>
      <div className="flex h-screen bg-gray-50">
        {/* Left Panel - Products */}
        <div className="flex-1 p-6">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Point of Sale</h1>
            
            {/* Barcode Scanner */}
            <form onSubmit={handleBarcodeSearch} className="mb-4">
              <div className="flex">
                <input
                  type="text"
                  placeholder="Scan or enter barcode..."
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={barcodeInput}
                  onChange={(e) => setBarcodeInput(e.target.value)}
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-r-lg hover:bg-blue-700"
                >
                  <Search className="h-5 w-5" />
                </button>
              </div>
            </form>

            {/* Product Search */}
            <div className="relative">
              <Search className="h-5 w-5 absolute left-3 top-3 text-gray-400" />
              <input
                type="text"
                placeholder="Search products..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          {/* Products Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 overflow-y-auto">
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                onClick={() => handleAddToCart(product)}
                className="bg-white p-4 rounded-lg shadow hover:shadow-md cursor-pointer transition-shadow"
              >
                <div className="text-center">
                  <div className="w-16 h-16 bg-gray-200 rounded-lg mx-auto mb-2 flex items-center justify-center">
                    <span className="text-2xl">📦</span>
                  </div>
                  <h3 className="font-medium text-gray-900 text-sm mb-1">{product.name}</h3>
                  <p className="text-lg font-bold text-blue-600">${product.price.toFixed(2)}</p>
                  {product.sku && (
                    <p className="text-xs text-gray-500">{product.sku}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Panel - Cart */}
        <div className="w-96 bg-white border-l border-gray-200 flex flex-col">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900">Cart</h2>
          </div>

          {/* Cart Items */}
          <div className="flex-1 overflow-y-auto p-6">
            {cart.length === 0 ? (
              <div className="text-center text-gray-500 mt-8">
                <p>Cart is empty</p>
                <p className="text-sm">Add products to start a sale</p>
              </div>
            ) : (
              <div className="space-y-4">
                {cart.map((item) => (
                  <div key={item.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">{item.name}</h4>
                      <p className="text-sm text-gray-600">${item.price.toFixed(2)} each</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                        className="p-1 text-gray-500 hover:text-gray-700"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="w-8 text-center font-medium">{item.quantity}</span>
                      <button
                        onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                        className="p-1 text-gray-500 hover:text-gray-700"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleRemoveFromCart(item.id)}
                        className="p-1 text-red-500 hover:text-red-700 ml-2"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Cart Summary */}
          {cart.length > 0 && (
            <div className="p-6 border-t border-gray-200">
              <div className="space-y-2 mb-4">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>${cartSubtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Tax:</span>
                  <span>$0.00</span>
                </div>
                <div className="flex justify-between font-bold text-lg">
                  <span>Total:</span>
                  <span>${cartTotal.toFixed(2)}</span>
                </div>
              </div>

              <div className="space-y-2">
                <button
                  onClick={() => setShowPayment(true)}
                  className="w-full bg-green-600 text-white py-3 rounded-lg font-medium hover:bg-green-700"
                >
                  Process Payment
                </button>
                <button
                  onClick={() => dispatch(clearCart())}
                  className="w-full bg-gray-200 text-gray-700 py-2 rounded-lg font-medium hover:bg-gray-300"
                >
                  Clear Cart
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Payment Modal */}
        {showPayment && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Process Payment</h3>
              
              <div className="space-y-4">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="flex justify-between font-bold text-lg">
                    <span>Total Amount:</span>
                    <span>${cartTotal.toFixed(2)}</span>
                  </div>
                </div>

                {/* Payment Method */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Payment Method
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => dispatch(setPaymentMethod('cash'))}
                      className={`p-3 rounded-lg border-2 flex items-center justify-center ${
                        paymentMethod === 'cash' 
                          ? 'border-blue-500 bg-blue-50 text-blue-700' 
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      <DollarSign className="h-5 w-5 mr-2" />
                      Cash
                    </button>
                    <button
                      onClick={() => dispatch(setPaymentMethod('card'))}
                      className={`p-3 rounded-lg border-2 flex items-center justify-center ${
                        paymentMethod === 'card' 
                          ? 'border-blue-500 bg-blue-50 text-blue-700' 
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      <CreditCard className="h-5 w-5 mr-2" />
                      Card
                    </button>
                  </div>
                </div>

                {/* Cash Payment */}
                {paymentMethod === 'cash' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Amount Received
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={amountPaid}
                      onChange={(e) => dispatch(setAmountPaid(parseFloat(e.target.value) || 0))}
                    />
                    {amountPaid >= cartTotal && (
                      <div className="mt-2 p-2 bg-green-50 rounded">
                        <div className="flex justify-between text-green-700">
                          <span>Change:</span>
                          <span className="font-bold">${change.toFixed(2)}</span>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    onClick={() => setShowPayment(false)}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleProcessSale}
                    className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700"
                  >
                    Complete Sale
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </RoleBasedLayout>
  )
}