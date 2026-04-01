import { createSlice } from '@reduxjs/toolkit'
import { apiSlice } from '../api/apiSlice'

// Initialize state from localStorage
const getInitialState = () => {
  const token = localStorage.getItem('token')
  const user = localStorage.getItem('user')
  
  if (token && user) {
    try {
      const userData = JSON.parse(user)
      return {
        user: userData,
        token,
        isAuthenticated: true,
        loginType: userData.userType,
      }
    } catch (error) {
      // If user data is corrupted, clear localStorage
      localStorage.removeItem('token')
      localStorage.removeItem('user')
    }
  }
  
  return {
    user: null,
    token: null,
    isAuthenticated: false,
    loginType: null,
  }
}

const authSlice = createSlice({
  name: 'auth',
  initialState: getInitialState(),
  reducers: {
    logout: (state) => {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      state.user = null
      state.token = null
      state.isAuthenticated = false
      state.loginType = null
    },
    setCredentials: (state, action) => {
      const { user, token, loginType } = action.payload
      state.user = user
      state.token = token
      state.isAuthenticated = true
      state.loginType = loginType
      localStorage.setItem('token', token)
      localStorage.setItem('user', JSON.stringify(user))
    }
  },
  extraReducers: (builder) => {
    builder
      .addMatcher(
        apiSlice.endpoints.loginSuperAdmin.matchFulfilled,
        (state, { payload }) => {
          state.user = payload.user
          state.token = payload.token
          state.isAuthenticated = true
          state.loginType = 'super_admin'
          localStorage.setItem('token', payload.token)
          localStorage.setItem('user', JSON.stringify(payload.user))
        }
      )
      .addMatcher(
        apiSlice.endpoints.loginOrganizationOwner.matchFulfilled,
        (state, { payload }) => {
          state.user = payload.user
          state.token = payload.token
          state.isAuthenticated = true
          state.loginType = 'organization_owner'
          localStorage.setItem('token', payload.token)
          localStorage.setItem('user', JSON.stringify(payload.user))
        }
      )
      .addMatcher(
        apiSlice.endpoints.loginOrganizationStaff.matchFulfilled,
        (state, { payload }) => {
          state.user = payload.user
          state.token = payload.token
          state.isAuthenticated = true
          state.loginType = 'organization_staff'
          localStorage.setItem('token', payload.token)
          localStorage.setItem('user', JSON.stringify(payload.user))
        }
      )
      .addMatcher(
        apiSlice.endpoints.signupUser.matchFulfilled,
        (state, { payload }) => {
          state.user = payload.user
          state.token = payload.token
          state.isAuthenticated = true
          state.loginType = 'organization_owner'
          localStorage.setItem('token', payload.token)
          localStorage.setItem('user', JSON.stringify(payload.user))
        }
      )
  },
})

export const { logout, setCredentials } = authSlice.actions
export default authSlice.reducer