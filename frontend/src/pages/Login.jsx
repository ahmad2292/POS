import { useState, useEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { useLoginSuperAdminMutation, useLoginOrganizationOwnerMutation, useLoginOrganizationStaffMutation } from '../store/api/apiSlice'
import toast from 'react-hot-toast'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [organizationId, setOrganizationId] = useState('')
  const { type } = useParams()
  const navigate = useNavigate()
  const { isAuthenticated, user } = useSelector(state => state.auth)
  const [loginSuperAdmin, { isLoading: isSuperAdminLoading }] = useLoginSuperAdminMutation()
  const [loginOrganizationOwner, { isLoading: isOwnerLoading }] = useLoginOrganizationOwnerMutation()
  const [loginOrganizationStaff, { isLoading: isStaffLoading }] = useLoginOrganizationStaffMutation()
  
  // Determine login type from URL
  const loginType = type === 'super-admin' ? 'super_admin' : 
                   type === 'owner' ? 'organization_owner' : 'organization_staff'
  
  const isLoading = isSuperAdminLoading || isOwnerLoading || isStaffLoading

  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.userType === 'super_admin') {
        navigate('/admin')
      } else {
        navigate('/dashboard')
      }
    }
  }, [isAuthenticated, user, navigate])

  // Error handling is now done in the mutation calls

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    try {
      switch (loginType) {
        case 'super_admin':
          await loginSuperAdmin({ email, password }).unwrap()
          break
        case 'organization_owner':
          await loginOrganizationOwner({ email, password }).unwrap()
          break
        case 'organization_staff':
          // if (!organizationId.trim()) {
          //   toast.error('Organization ID is required for staff login')
          //   return
          // }
          await loginOrganizationStaff({ email, password, organizationId }).unwrap()
          break
      }
    } catch (error) {
      toast.error(error.data?.message || 'Login failed')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-md w-full mx-4">
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-8">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-blue-600 rounded-xl flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path d="M4 4a2 2 0 00-2 2v1h16V6a2 2 0 00-2-2H4zM18 9H2v5a2 2 0 002 2h12a2 2 0 002-2V9zM4 13a1 1 0 011-1h1a1 1 0 110 2H5a1 1 0 01-1-1zm5-1a1 1 0 100 2h1a1 1 0 100-2H9z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              {loginType === 'super_admin' ? 'Super Admin Login' :
               loginType === 'organization_owner' ? 'Organization Owner Login' :
               'Staff Login'}
            </h2>
            <p className="text-gray-600">
              {loginType === 'super_admin' ? 'Access system administration' :
               loginType === 'organization_owner' ? 'Manage your organization' :
               'Access your POS system'}
            </p>
          </div>

          <form className="space-y-6" onSubmit={handleSubmit}>
            


            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>
              <input
                type="email"
                required
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <input
                type="password"
                required
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            {/* {loginType === 'organization_staff' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Organization ID
                </label>
                <input
                  type="text"
                  required
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                  placeholder="Enter organization ID"
                  value={organizationId}
                  onChange={(e) => setOrganizationId(e.target.value)}
                />
              </div>
            )} */}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <div className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Signing in...
                </div>
              ) : (
                'Sign In'
              )}
            </button>

            <div className="text-center space-y-2">
              {loginType !== 'super_admin' && (
                <Link to="/signup" className="block text-blue-600 hover:text-blue-700 font-medium transition-colors">
                  Don't have an account? <span className="underline">Sign up</span>
                </Link>
              )}
              <div className="text-sm text-gray-500">
                Login as: 
                <Link to="/login" className="text-blue-600 hover:text-blue-700 ml-1">Staff</Link> | 
                <Link to="/login/owner" className="text-blue-600 hover:text-blue-700 ml-1">Owner</Link> | 
                <Link to="/login/super-admin" className="text-blue-600 hover:text-blue-700 ml-1">Admin</Link>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}