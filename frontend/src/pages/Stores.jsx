import { useState } from 'react'
import { useGetStoresQuery, useCreateStoreMutation, useUpdateStoreMutation, useDeleteStoreMutation } from '../store/api/apiSlice'
import RoleBasedLayout from '../components/layout/RoleBasedLayout'
import { Plus, Edit, Trash2, Store } from 'lucide-react'
import toast from 'react-hot-toast'

export default function Stores() {
  const { data: stores = [], isLoading, error } = useGetStoresQuery()
  const [createStore] = useCreateStoreMutation()
  const [updateStore] = useUpdateStoreMutation()
  const [deleteStore] = useDeleteStoreMutation()
  const [showModal, setShowModal] = useState(false)
  const [editingStore, setEditingStore] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    location: '',
    timezone: 'UTC'
  })

  // RTK Query handles data fetching automatically
  if (error) {
    toast.error(error.data?.error || 'Failed to load stores')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    try {
      if (editingStore) {
        await updateStore({ id: editingStore.id, ...formData }).unwrap()
        toast.success('Store updated successfully')
      } else {
        await createStore(formData).unwrap()
        toast.success('Store created successfully')
      }

      setShowModal(false)
      setEditingStore(null)
      setFormData({ name: '', location: '', timezone: 'UTC' })
    } catch (error) {
      toast.error(error.data?.error || 'Operation failed')
    }
  }

  const handleEdit = (store) => {
    setEditingStore(store)
    setFormData({
      name: store.name,
      location: store.location || '',
      timezone: store.timezone || 'UTC'
    })
    setShowModal(true)
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this store?')) {
      try {
        await deleteStore(id).unwrap()
        toast.success('Store deleted successfully')
      } catch (error) {
        toast.error(error.data?.error || 'Failed to delete store')
      }
    }
  }

  return (
    <RoleBasedLayout>
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Stores</h1>
            <p className="text-gray-600">Manage your store locations</p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center hover:bg-blue-700"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Store
          </button>
        </div>

        {/* Stores Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {stores.map((store) => (
            <div key={store.id} className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <Store className="h-8 w-8 text-blue-500" />
                <div className="flex space-x-2">
                  <button
                    onClick={() => handleEdit(store)}
                    className="text-blue-600 hover:text-blue-900"
                  >
                    <Edit className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(store.id)}
                    className="text-red-600 hover:text-red-900"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              
              <h3 className="text-lg font-semibold text-gray-900 mb-2">{store.name}</h3>
              <p className="text-gray-600 mb-2">{store.location || 'No location specified'}</p>
              <p className="text-sm text-gray-500">Timezone: {store.timezone}</p>
              <p className="text-sm text-gray-500">
                Created: {new Date(store.created_at).toLocaleDateString()}
              </p>
            </div>
          ))}
        </div>

        {stores.length === 0 && (
          <div className="text-center py-12">
            <Store className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">No stores found</p>
          </div>
        )}

        {/* Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
              <h3 className="text-lg font-bold text-gray-900 mb-4">
                {editingStore ? 'Edit Store' : 'Add New Store'}
              </h3>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Store Name *
                  </label>
                  <input
                    type="text"
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Location
                  </label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Timezone
                  </label>
                  <select
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={formData.timezone}
                    onChange={(e) => setFormData({ ...formData, timezone: e.target.value })}
                  >
                    <option value="UTC">UTC</option>
                    <option value="America/New_York">Eastern Time</option>
                    <option value="America/Chicago">Central Time</option>
                    <option value="America/Denver">Mountain Time</option>
                    <option value="America/Los_Angeles">Pacific Time</option>
                  </select>
                </div>
                
                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowModal(false)
                      setEditingStore(null)
                      setFormData({ name: '', location: '', timezone: 'UTC' })
                    }}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
                  >
                    {editingStore ? 'Update' : 'Create'}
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