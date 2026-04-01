import { useState, useEffect } from 'react'
import { useGetTenantProfileQuery, useUpdateTenantProfileMutation, useGetTenantUsageQuery } from '../store/api/apiSlice'
import RoleBasedLayout from '../components/layout/RoleBasedLayout'
import { Save, CreditCard, Users, Store, Monitor } from 'lucide-react'
import toast from 'react-hot-toast'

export default function Settings() {
  const { data: profile, isLoading } = useGetTenantProfileQuery()
  const { data: usage } = useGetTenantUsageQuery()
  const [updateTenantProfile] = useUpdateTenantProfileMutation()
  const [formData, setFormData] = useState({
    business_name: '',
    owner_name: '',
    phone: ''
  })

  // RTK Query handles data fetching automatically

  useEffect(() => {
    if (profile) {
      setFormData({
        business_name: profile.business_name || '',
        owner_name: profile.owner_name || '',
        phone: profile.phone || ''
      })
    }
  }, [profile])

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await updateTenantProfile(formData).unwrap()
      toast.success('Profile updated successfully')
    } catch (error) {
      toast.error(error.data?.error || 'Failed to update profile')
    }
  }

  const getPlanColor = (plan) => {
    switch (plan) {
      case 'trial':
        return 'bg-blue-100 text-blue-800'
      case 'basic':
        return 'bg-green-100 text-green-800'
      case 'standard':
        return 'bg-purple-100 text-purple-800'
      case 'premium':
        return 'bg-yellow-100 text-yellow-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getUsagePercentage = (current, limit) => {
    if (limit === 999) return 0 // Unlimited
    return Math.min((current / limit) * 100, 100)
  }

  const getUsageColor = (percentage) => {
    if (percentage >= 90) return 'bg-red-500'
    if (percentage >= 70) return 'bg-yellow-500'
    return 'bg-green-500'
  }

  return (
    <RoleBasedLayout>
      <div className="p-6 max-w-4xl">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
          <p className="text-gray-600">Manage your account and subscription</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Profile Settings */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Business Profile</h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Business Name
                </label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={formData.business_name}
                  onChange={(e) => setFormData({ ...formData, business_name: e.target.value })}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Owner Name
                </label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={formData.owner_name}
                  onChange={(e) => setFormData({ ...formData, owner_name: e.target.value })}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>
              
              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 flex items-center justify-center"
              >
                <Save className="h-4 w-4 mr-2" />
                Save Changes
              </button>
            </form>
          </div>

          {/* Subscription Info */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Subscription</h2>
            
            {profile && (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Current Plan:</span>
                  <span className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${getPlanColor(profile.plan)}`}>
                    {profile.plan?.toUpperCase()}
                  </span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Status:</span>
                  <span className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${
                    profile.status === 'active' ? 'bg-green-100 text-green-800' :
                    profile.status === 'trialing' ? 'bg-blue-100 text-blue-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {profile.status?.toUpperCase()}
                  </span>
                </div>
                
                {profile.trial_end && profile.status === 'trialing' && (
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Trial Ends:</span>
                    <span className="text-sm font-medium">
                      {new Date(profile.trial_end).toLocaleDateString()}
                    </span>
                  </div>
                )}
                
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Organization ID:</span>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm font-mono bg-gray-100 px-2 py-1 rounded">
                      {profile.id}
                    </span>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(profile.id)
                        toast.success('Organization ID copied!')
                      }}
                      className="text-blue-600 hover:text-blue-800 text-xs"
                    >
                      Copy
                    </button>
                  </div>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Member Since:</span>
                  <span className="text-sm">
                    {new Date(profile.created_at).toLocaleDateString()}
                  </span>
                </div>
                
                <button className="w-full bg-purple-600 text-white py-2 px-4 rounded-md hover:bg-purple-700 flex items-center justify-center">
                  <CreditCard className="h-4 w-4 mr-2" />
                  Manage Billing
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Usage Statistics */}
        {usage && (
          <div className="mt-6 bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Usage & Limits</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="text-center">
                <Store className="h-8 w-8 text-blue-500 mx-auto mb-2" />
                <div className="text-2xl font-bold text-gray-900">{usage.current.stores}</div>
                <div className="text-sm text-gray-600">
                  of {usage.limits.stores === 999 ? '∞' : usage.limits.stores} Stores
                </div>
                {usage.limits.stores !== 999 && (
                  <div className="mt-2 bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${getUsageColor(getUsagePercentage(usage.current.stores, usage.limits.stores))}`}
                      style={{ width: `${getUsagePercentage(usage.current.stores, usage.limits.stores)}%` }}
                    />
                  </div>
                )}
              </div>
              
              <div className="text-center">
                <Users className="h-8 w-8 text-green-500 mx-auto mb-2" />
                <div className="text-2xl font-bold text-gray-900">{usage.current.users}</div>
                <div className="text-sm text-gray-600">
                  of {usage.limits.users === 999 ? '∞' : usage.limits.users} Users
                </div>
                {usage.limits.users !== 999 && (
                  <div className="mt-2 bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${getUsageColor(getUsagePercentage(usage.current.users, usage.limits.users))}`}
                      style={{ width: `${getUsagePercentage(usage.current.users, usage.limits.users)}%` }}
                    />
                  </div>
                )}
              </div>
              
              <div className="text-center">
                <Monitor className="h-8 w-8 text-purple-500 mx-auto mb-2" />
                <div className="text-2xl font-bold text-gray-900">{usage.current.terminals}</div>
                <div className="text-sm text-gray-600">
                  of {usage.limits.terminals === 999 ? '∞' : usage.limits.terminals} Terminals
                </div>
                {usage.limits.terminals !== 999 && (
                  <div className="mt-2 bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${getUsageColor(getUsagePercentage(usage.current.terminals, usage.limits.terminals))}`}
                      style={{ width: `${getUsagePercentage(usage.current.terminals, usage.limits.terminals)}%` }}
                    />
                  </div>
                )}
              </div>
              
              <div className="text-center">
                <CreditCard className="h-8 w-8 text-orange-500 mx-auto mb-2" />
                <div className="text-2xl font-bold text-gray-900">${usage.current.revenue.toFixed(0)}</div>
                <div className="text-sm text-gray-600">Total Revenue</div>
                <div className="text-xs text-gray-500 mt-1">
                  {usage.current.sales} total sales
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </RoleBasedLayout>
  )
}