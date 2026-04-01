import { useState } from 'react'
import { useGetSalesQuery, useRefundSaleMutation } from '../store/api/apiSlice'
import RoleBasedLayout from '../components/layout/RoleBasedLayout'
import { Search, Eye, RefreshCw, Calendar } from 'lucide-react'
import toast from 'react-hot-toast'

export default function Sales() {
  const { data: sales = [], isLoading } = useGetSalesQuery()
  const [refundSale] = useRefundSaleMutation()
  const [searchTerm, setSearchTerm] = useState('')
  const [dateFilter, setDateFilter] = useState('')
  const [selectedSale, setSelectedSale] = useState(null)
  const [showDetails, setShowDetails] = useState(false)

  const filteredSales = sales.filter(sale => {
    const matchesSearch = (sale.receipt_number || sale.id || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (sale.cashier_name || '').toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesDate = !dateFilter || (sale.created_at || '').startsWith(dateFilter)
    
    return matchesSearch && matchesDate
  })

  const handleRefund = async (saleId) => {
    if (window.confirm('Are you sure you want to refund this sale?')) {
      try {
        await refundSale({ id: saleId, reason: 'Customer request' }).unwrap()
        toast.success('Sale refunded successfully')
      } catch (error) {
        toast.error(error.data?.error || 'Failed to refund sale')
      }
    }
  }

  const viewSaleDetails = (sale) => {
    setSelectedSale(sale)
    setShowDetails(true)
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800'
      case 'refunded':
        return 'bg-red-100 text-red-800'
      case 'voided':
        return 'bg-gray-100 text-gray-800'
      default:
        return 'bg-blue-100 text-blue-800'
    }
  }

  return (
    <RoleBasedLayout>
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Sales</h1>
            <p className="text-gray-600">View and manage your sales transactions</p>
          </div>
        </div>

        {/* Filters */}
        <div className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative">
            <Search className="h-5 w-5 absolute left-3 top-3 text-gray-400" />
            <input
              type="text"
              placeholder="Search by receipt number or cashier..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <div className="relative">
            <Calendar className="h-5 w-5 absolute left-3 top-3 text-gray-400" />
            <input
              type="date"
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
            />
          </div>
        </div>

        {/* Sales Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Receipt #
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date & Time
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Cashier
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Items
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredSales.map((sale) => {
                const totalAmount = sale.total_amount || sale.total || 0
                return (
                  <tr key={sale.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {sale.receipt_number || sale.id}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {new Date(sale.created_at).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {sale.cashier_name || 'Unknown'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {sale.item_count || sale.items?.length || 0} item(s)
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      ${parseFloat(totalAmount || 0).toFixed(2)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(sale.status)}`}>
                        {sale.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button
                        onClick={() => viewSaleDetails(sale)}
                        className="text-blue-600 hover:text-blue-900 mr-3"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      {sale.status === 'completed' && (
                        <button
                          onClick={() => handleRefund(sale.id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          <RefreshCw className="h-4 w-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          
          {filteredSales.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500">No sales found</p>
            </div>
          )}
        </div>

        {/* Sale Details Modal */}
        {showDetails && selectedSale && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
              <h3 className="text-lg font-bold text-gray-900 mb-4">
                Sale Details - {selectedSale.receipt_number || selectedSale.id}
              </h3>
              
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium text-gray-700">Date:</span>
                    <p>{new Date(selectedSale.created_at).toLocaleString()}</p>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">Cashier:</span>
                    <p>{selectedSale.cashier_name || 'Unknown'}</p>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">Store:</span>
                    <p>{selectedSale.store_name || 'Unknown'}</p>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">Status:</span>
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(selectedSale.status)}`}>
                      {selectedSale.status}
                    </span>
                  </div>
                </div>

                {/* Items */}
                <div>
                  <h4 className="font-medium text-gray-700 mb-2">Items:</h4>
                  <div className="space-y-2">
                    {(selectedSale.items || []).map((item, index) => (
                      <div key={index} className="flex justify-between text-sm bg-gray-50 p-2 rounded">
                        <span>Item {index + 1} x {item.quantity}</span>
                        <span>${parseFloat(item.total_price || 0).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Totals */}
                <div className="border-t pt-4">
                  <div className="flex justify-between text-sm mb-1">
                    <span>Tax:</span>
                    <span>${parseFloat(selectedSale.tax_amount || 0).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Discount:</span>
                    <span>${parseFloat(selectedSale.discount_amount || 0).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between font-bold">
                    <span>Total:</span>
                    <span>${parseFloat(selectedSale.total_amount || 0).toFixed(2)}</span>
                  </div>
                </div>

                {/* Payment Info */}
                {selectedSale.payment_info && (
                  <div className="border-t pt-4">
                    <h4 className="font-medium text-gray-700 mb-2">Payment:</h4>
                    {(() => {
                      const paymentInfo = JSON.parse(selectedSale.payment_info)
                      return (
                        <div className="text-sm space-y-1">
                          <div className="flex justify-between">
                            <span>Method:</span>
                            <span className="capitalize">{paymentInfo.method}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Amount Paid:</span>
                            <span>${parseFloat(paymentInfo.amount_paid).toFixed(2)}</span>
                          </div>
                          {paymentInfo.change > 0 && (
                            <div className="flex justify-between">
                              <span>Change:</span>
                              <span>${parseFloat(paymentInfo.change).toFixed(2)}</span>
                            </div>
                          )}
                        </div>
                      )
                    })()}
                  </div>
                )}
              </div>
              
              <div className="flex justify-end space-x-3 pt-6">
                <button
                  onClick={() => setShowDetails(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </RoleBasedLayout>
  )
}