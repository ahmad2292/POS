import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

const baseQuery = fetchBaseQuery({
  baseUrl: 'http://localhost:3000/api/v1',
  prepareHeaders: (headers) => {
    const token = localStorage.getItem('token')
    if (token) {
      headers.set('authorization', `Bearer ${token}`)
    }
    return headers
  },
})

const baseQueryWithReauth = async (args, api, extraOptions) => {
  let result = await baseQuery(args, api, extraOptions)
  
  if (result.error && result.error.status === 401) {
    localStorage.removeItem('token')
    window.location.href = '/login'
  }
  
  return result
}

export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Product', 'Store', 'Sale', 'User', 'Terminal', 'Organization', 'Tenant'],
  endpoints: (builder) => ({
    // Auth endpoints
    loginSuperAdmin: builder.mutation({
      query: (credentials) => ({
        url: '/auth/super-admin/login',
        method: 'POST',
        body: credentials,
      }),
    }),
    loginOrganizationOwner: builder.mutation({
      query: (credentials) => ({
        url: '/auth/organization-owner/login',
        method: 'POST',
        body: credentials,
      }),
    }),
    loginOrganizationStaff: builder.mutation({
      query: (credentials) => ({
        url: '/auth/organization-staff/login',
        method: 'POST',
        body: credentials,
      }),
    }),
    signupUser: builder.mutation({
      query: (signupData) => ({
        url: '/saas/signup',
        method: 'POST',
        body: signupData,
      }),
    }),

    // Products endpoints
    getProducts: builder.query({
      query: () => '/products',
      providesTags: ['Product'],
    }),
    createProduct: builder.mutation({
      query: (productData) => ({
        url: '/products',
        method: 'POST',
        body: productData,
      }),
      invalidatesTags: ['Product'],
    }),
    updateProduct: builder.mutation({
      query: ({ id, ...productData }) => ({
        url: `/products/${id}`,
        method: 'PUT',
        body: productData,
      }),
      invalidatesTags: ['Product'],
    }),
    deleteProduct: builder.mutation({
      query: (id) => ({
        url: `/products/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Product'],
    }),
    searchProducts: builder.query({
      query: (query) => `/products/search/${query}`,
    }),
    searchByBarcode: builder.query({
      query: (barcode) => `/products/barcode/${barcode}`,
    }),

    // Stores endpoints
    getStores: builder.query({
      query: () => '/stores',
      providesTags: ['Store'],
    }),
    createStore: builder.mutation({
      query: (storeData) => ({
        url: '/stores',
        method: 'POST',
        body: storeData,
      }),
      invalidatesTags: ['Store'],
    }),
    updateStore: builder.mutation({
      query: ({ id, ...storeData }) => ({
        url: `/stores/${id}`,
        method: 'PUT',
        body: storeData,
      }),
      invalidatesTags: ['Store'],
    }),
    deleteStore: builder.mutation({
      query: (id) => ({
        url: `/stores/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Store'],
    }),

    // Sales endpoints
    getSales: builder.query({
      query: (params = {}) => {
        const queryParams = new URLSearchParams(params).toString()
        return `/sales?${queryParams}`
      },
      providesTags: ['Sale'],
    }),
    createSale: builder.mutation({
      query: (saleData) => ({
        url: '/sales',
        method: 'POST',
        body: saleData,
      }),
      invalidatesTags: ['Sale'],
    }),
    refundSale: builder.mutation({
      query: ({ id, reason }) => ({
        url: `/sales/${id}/refund`,
        method: 'POST',
        body: { reason },
      }),
      invalidatesTags: ['Sale'],
    }),
    getSalesReports: builder.query({
      query: (params = {}) => {
        const queryParams = new URLSearchParams(params).toString()
        return `/sales/reports/summary?${queryParams}`
      },
    }),
    getDailySalesChart: builder.query({
      query: (params = {}) => {
        const queryParams = new URLSearchParams(params).toString()
        return `/sales/reports/daily?${queryParams}`
      },
    }),

    // Users endpoints
    getUsers: builder.query({
      query: () => '/users',
      providesTags: ['User'],
    }),
    createUser: builder.mutation({
      query: (userData) => ({
        url: '/users',
        method: 'POST',
        body: userData,
      }),
      invalidatesTags: ['User'],
    }),
    updateUser: builder.mutation({
      query: ({ id, ...userData }) => ({
        url: `/users/${id}`,
        method: 'PUT',
        body: userData,
      }),
      invalidatesTags: ['User'],
    }),
    deleteUser: builder.mutation({
      query: (id) => ({
        url: `/users/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['User'],
    }),
    changeUserPassword: builder.mutation({
      query: ({ id, new_password }) => ({
        url: `/users/${id}/change-password`,
        method: 'POST',
        body: { new_password },
      }),
    }),

    // Terminals endpoints
    getTerminals: builder.query({
      query: (params = {}) => {
        const queryParams = new URLSearchParams(params).toString()
        return `/terminals?${queryParams}`
      },
      providesTags: ['Terminal'],
    }),
    registerTerminal: builder.mutation({
      query: (terminalData) => ({
        url: '/terminals/register',
        method: 'POST',
        body: terminalData,
      }),
      invalidatesTags: ['Terminal'],
    }),
    updateTerminal: builder.mutation({
      query: ({ id, ...terminalData }) => ({
        url: `/terminals/${id}`,
        method: 'PUT',
        body: terminalData,
      }),
      invalidatesTags: ['Terminal'],
    }),
    deleteTerminal: builder.mutation({
      query: (id) => ({
        url: `/terminals/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Terminal'],
    }),
    sendHeartbeat: builder.mutation({
      query: (terminalId) => ({
        url: `/terminals/${terminalId}/heartbeat`,
        method: 'POST',
      }),
    }),
    setTerminalOffline: builder.mutation({
      query: (terminalId) => ({
        url: `/terminals/${terminalId}/offline`,
        method: 'POST',
      }),
    }),

    // Tenant endpoints
    getTenantProfile: builder.query({
      query: () => '/tenant/profile',
      providesTags: ['Tenant'],
    }),
    updateTenantProfile: builder.mutation({
      query: (profileData) => ({
        url: '/tenant/profile',
        method: 'PUT',
        body: profileData,
      }),
      invalidatesTags: ['Tenant'],
    }),
    getTenantUsage: builder.query({
      query: () => '/tenant/usage',
    }),
    getDashboardStats: builder.query({
      query: () => '/tenant/dashboard',
    }),
    getSubscriptionPlans: builder.query({
      query: () => '/saas/plans',
    }),

    // Organizations endpoints (Super Admin)
    getOrganizations: builder.query({
      query: () => '/organizations',
      providesTags: ['Organization'],
    }),
    createOrganization: builder.mutation({
      query: (orgData) => ({
        url: '/organizations',
        method: 'POST',
        body: orgData,
      }),
      invalidatesTags: ['Organization'],
    }),
    updateOrganization: builder.mutation({
      query: ({ id, ...orgData }) => ({
        url: `/organizations/${id}`,
        method: 'PUT',
        body: orgData,
      }),
      invalidatesTags: ['Organization'],
    }),
    deleteOrganization: builder.mutation({
      query: (id) => ({
        url: `/organizations/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Organization'],
    }),
    updateOrganizationStatus: builder.mutation({
      query: ({ id, status }) => ({
        url: `/organizations/${id}/status`,
        method: 'PATCH',
        body: { status },
      }),
      invalidatesTags: ['Organization'],
    }),
  }),
})

export const {
  // Auth hooks
  useLoginSuperAdminMutation,
  useLoginOrganizationOwnerMutation,
  useLoginOrganizationStaffMutation,
  useSignupUserMutation,
  
  // Products hooks
  useGetProductsQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
  useSearchProductsQuery,
  useSearchByBarcodeQuery,
  
  // Stores hooks
  useGetStoresQuery,
  useCreateStoreMutation,
  useUpdateStoreMutation,
  useDeleteStoreMutation,
  
  // Sales hooks
  useGetSalesQuery,
  useCreateSaleMutation,
  useRefundSaleMutation,
  useGetSalesReportsQuery,
  useGetDailySalesChartQuery,
  
  // Users hooks
  useGetUsersQuery,
  useCreateUserMutation,
  useUpdateUserMutation,
  useDeleteUserMutation,
  useChangeUserPasswordMutation,
  
  // Terminals hooks
  useGetTerminalsQuery,
  useRegisterTerminalMutation,
  useUpdateTerminalMutation,
  useDeleteTerminalMutation,
  useSendHeartbeatMutation,
  useSetTerminalOfflineMutation,
  
  // Tenant hooks
  useGetTenantProfileQuery,
  useUpdateTenantProfileMutation,
  useGetTenantUsageQuery,
  useGetDashboardStatsQuery,
  useGetSubscriptionPlansQuery,
  
  // Organizations hooks
  useGetOrganizationsQuery,
  useCreateOrganizationMutation,
  useUpdateOrganizationMutation,
  useDeleteOrganizationMutation,
  useUpdateOrganizationStatusMutation,
} = apiSlice