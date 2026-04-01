import { useSelector } from 'react-redux'
import RoleBasedLayout from '../components/layout/RoleBasedLayout'
import { BarChart3, DollarSign, ShoppingCart, Users, TrendingUp } from 'lucide-react'
import { useGetDashboardStatsQuery } from '../store/api/apiSlice'

export default function Dashboard() {
  const { user } = useSelector(state => state.auth)
  const { data: dashboardStats, isLoading: loading } = useGetDashboardStatsQuery()

  const stats = [
    {
      name: 'Today\'s Sales',
      value: dashboardStats?.today?.sales || 0,
      change: '+12%',
      icon: ShoppingCart,
      color: 'bg-blue-500'
    },
    {
      name: 'Today\'s Revenue',
      value: `$${(dashboardStats?.today?.revenue || 0).toFixed(2)}`,
      change: '+8%',
      icon: DollarSign,
      color: 'bg-green-500'
    },
    {
      name: 'Monthly Sales',
      value: dashboardStats?.month?.sales || 0,
      change: '+23%',
      icon: BarChart3,
      color: 'bg-purple-500'
    },
    {
      name: 'Active Terminals',
      value: dashboardStats?.activeTerminals || 0,
      change: '0%',
      icon: Users,
      color: 'bg-orange-500'
    }
  ]

  if (loading) {
    return (
      <RoleBasedLayout>
        <div className="flex items-center justify-center h-full">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
        </div>
      </RoleBasedLayout>
    )
  }

  return (
    <RoleBasedLayout>
      <div className="p-6">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">
            Welcome back, {user?.firstName} {user?.lastName}!
          </h1>
          <p className="text-gray-600">
            Here's what's happening with {user?.organizationName} today.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat) => (
            <div key={stat.name} className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className={`${stat.color} p-3 rounded-lg`}>
                  <stat.icon className="h-6 w-6 text-white" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">{stat.name}</p>
                  <p className="text-2xl font-semibold text-gray-900">{stat.value}</p>
                </div>
              </div>
              <div className="mt-4 flex items-center text-sm">
                <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
                <span className="text-green-600 font-medium">{stat.change}</span>
                <span className="text-gray-600 ml-1">from last period</span>
              </div>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <button className="w-full text-left p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors">
                <div className="flex items-center">
                  <ShoppingCart className="h-5 w-5 text-blue-500 mr-3" />
                  <span className="font-medium">Start New Sale</span>
                </div>
              </button>
              <button className="w-full text-left p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors">
                <div className="flex items-center">
                  <BarChart3 className="h-5 w-5 text-green-500 mr-3" />
                  <span className="font-medium">View Reports</span>
                </div>
              </button>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Account Status</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Role:</span>
                <span className="font-medium capitalize">{user?.roleName || user?.userType?.replace('_', ' ')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Organization:</span>
                <span className="font-medium">{user?.organizationName}</span>
              </div>
              {user?.storeId && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Store:</span>
                  <span className="font-medium">Store {user.storeId}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-600">Total Revenue:</span>
                <span className="font-medium">
                  ${(dashboardStats?.total?.revenue || 0).toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </RoleBasedLayout>
  )
}