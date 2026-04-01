import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { Provider, useSelector } from 'react-redux'
import { Toaster } from 'react-hot-toast'
import store from './store'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Dashboard from './pages/Dashboard'
import SuperAdminDashboard from './pages/SuperAdminDashboard'
import POS from './pages/POS'
import Products from './pages/Products'
import Sales from './pages/Sales'
import Stores from './pages/Stores'
import Users from './pages/Users'
import Terminals from './pages/Terminals'
import Settings from './pages/Settings'
import Reports from './pages/Reports'

function ProtectedRoute({ children, allowedUserTypes = [] }) {
  const { isAuthenticated, user } = useSelector(state => state.auth)
  
  if (!isAuthenticated) {
    return <Navigate to="/login" />
  }
  
  if (allowedUserTypes.length > 0 && !allowedUserTypes.includes(user?.userType)) {
    return <Navigate to="/login" />
  }
  
  return children
}

function SuperAdminRoute({ children }) {
  return (
    <ProtectedRoute allowedUserTypes={['super_admin']}>
      {children}
    </ProtectedRoute>
  )
}

function OrganizationRoute({ children }) {
  return (
    <ProtectedRoute allowedUserTypes={['organization_owner', 'organization_staff']}>
      {children}
    </ProtectedRoute>
  )
}

function AppRoutes() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/login/:type" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          
          {/* Super Admin Routes */}
          <Route path="/admin" element={
            <SuperAdminRoute>
              <SuperAdminDashboard />
            </SuperAdminRoute>
          } />
          
          {/* Organization Routes */}
          <Route path="/dashboard" element={
            <OrganizationRoute>
              <Dashboard />
            </OrganizationRoute>
          } />
          <Route path="/pos" element={
            <OrganizationRoute>
              <POS />
            </OrganizationRoute>
          } />
          <Route path="/products" element={
            <OrganizationRoute>
              <Products />
            </OrganizationRoute>
          } />
          <Route path="/sales" element={
            <OrganizationRoute>
              <Sales />
            </OrganizationRoute>
          } />
          <Route path="/stores" element={
            <OrganizationRoute>
              <Stores />
            </OrganizationRoute>
          } />
          <Route path="/users" element={
            <OrganizationRoute>
              <Users />
            </OrganizationRoute>
          } />
          <Route path="/terminals" element={
            <OrganizationRoute>
              <Terminals />
            </OrganizationRoute>
          } />
          <Route path="/settings" element={
            <OrganizationRoute>
              <Settings />
            </OrganizationRoute>
          } />
          <Route path="/reports" element={
            <OrganizationRoute>
              <Reports />
            </OrganizationRoute>
          } />
          
          <Route path="/" element={<Navigate to="/dashboard" />} />
        </Routes>
        <Toaster position="top-right" />
      </div>
    </Router>
  )
}

function App() {
  return (
    <Provider store={store}>
      <AppRoutes />
    </Provider>
  )
}

export default App