import { useState } from 'react'
import { useGetTerminalsQuery, useRegisterTerminalMutation, useUpdateTerminalMutation, useDeleteTerminalMutation, useGetStoresQuery } from '../store/api/apiSlice'
import RoleBasedLayout from '../components/layout/RoleBasedLayout'
import { Plus, Edit, Trash2, Monitor, Wifi, WifiOff } from 'lucide-react'
import toast from 'react-hot-toast'

export default function Terminals() {
  const { data: terminals = [], isLoading } = useGetTerminalsQuery()
  const { data: stores = [] } = useGetStoresQuery()
  const [registerTerminal] = useRegisterTerminalMutation()
  const [updateTerminal] = useUpdateTerminalMutation()
  const [deleteTerminal] = useDeleteTerminalMutation()
  const [showModal, setShowModal] = useState(false)
  const [editingTerminal, setEditingTerminal] = useState(null)
  const [formData, setFormData] = useState({
    device_name: '',
    store_id: ''
  })

  // RTK Query handles data fetching automatically

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    try {
      if (editingTerminal) {
        await updateTerminal({ id: editingTerminal.id, ...formData }).unwrap()
        toast.success('Terminal updated successfully')
      } else {
        await registerTerminal(formData).unwrap()
        toast.success('Terminal registered successfully')
      }

      setShowModal(false)
      setEditingTerminal(null)
      setFormData({ device_name: '', store_id: '' })
    } catch (error) {
      toast.error(error.data?.error || 'Operation failed')
    }
  }

  const handleEdit = (terminal) => {
    setEditingTerminal(terminal)
    setFormData({
      device_name: terminal.device_name,
      store_id: terminal.store_id
    })
    setShowModal(true)
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this terminal?')) {
      try {
        await deleteTerminal(id).unwrap()
        toast.success('Terminal deleted successfully')
      } catch (error) {
        toast.error(error.data?.error || 'Failed to delete terminal')
      }
    }
  }

  const getStatusIcon = (status) => {
    return status === 'online' ? (
      <Wifi className="h-5 w-5 text-green-500" />
    ) : (
      <WifiOff className="h-5 w-5 text-red-500" />
    )
  }

  const getStatusColor = (status) => {
    return status === 'online' 
      ? 'bg-green-100 text-green-800' 
      : 'bg-red-100 text-red-800'
  }

  return (
    <RoleBasedLayout>
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Terminals</h1>
            <p className="text-gray-600">Manage your POS terminals</p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center hover:bg-blue-700"
          >
            <Plus className="h-4 w-4 mr-2" />
            Register Terminal
          </button>
        </div>

        {/* Terminals Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {terminals.map((terminal) => (
            <div key={terminal.id} className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center">
                  <Monitor className="h-8 w-8 text-blue-500 mr-3" />
                  {getStatusIcon(terminal.status)}
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => handleEdit(terminal)}
                    className="text-blue-600 hover:text-blue-900"
                  >
                    <Edit className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(terminal.id)}
                    className="text-red-600 hover:text-red-900"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {terminal.device_name}
              </h3>
              
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Status:</span>
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(terminal.status)}`}>
                    {terminal.status}
                  </span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Store:</span>
                  <span className="text-sm font-medium">{terminal.store_name}</span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Last Seen:</span>
                  <span className="text-sm">
                    {terminal.last_seen ? new Date(terminal.last_seen).toLocaleString() : 'Never'}
                  </span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Registered:</span>
                  <span className="text-sm">
                    {new Date(terminal.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {terminals.length === 0 && (
          <div className="text-center py-12">
            <Monitor className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">No terminals registered</p>
          </div>
        )}

        {/* Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
              <h3 className="text-lg font-bold text-gray-900 mb-4">
                {editingTerminal ? 'Edit Terminal' : 'Register New Terminal'}
              </h3>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Device Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Main Counter Terminal"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={formData.device_name}
                    onChange={(e) => setFormData({ ...formData, device_name: e.target.value })}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Store *
                  </label>
                  <select
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={formData.store_id}
                    onChange={(e) => setFormData({ ...formData, store_id: e.target.value })}
                  >
                    <option value="">Select a store</option>
                    {stores.map((store) => (
                      <option key={store.id} value={store.id}>
                        {store.name}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowModal(false)
                      setEditingTerminal(null)
                      setFormData({ device_name: '', store_id: '' })
                    }}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
                  >
                    {editingTerminal ? 'Update' : 'Register'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </RoleBasedLayout>
  )
}