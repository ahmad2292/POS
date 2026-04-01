// Example usage of RTK Query hooks

import React from 'react'
import {
  useGetProductsQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
  useLoginSuperAdminMutation,
  useGetSalesQuery,
  useCreateSaleMutation,
} from '../store/api/apiSlice'

// Products Example
const ProductsComponent = () => {
  const { data: products, error, isLoading } = useGetProductsQuery()
  const [createProduct] = useCreateProductMutation()
  const [updateProduct] = useUpdateProductMutation()
  const [deleteProduct] = useDeleteProductMutation()

  const handleCreateProduct = async (productData) => {
    try {
      await createProduct(productData).unwrap()
      // Success - data automatically refetched
    } catch (error) {
      console.error('Failed to create product:', error)
    }
  }

  const handleUpdateProduct = async (id, productData) => {
    try {
      await updateProduct({ id, ...productData }).unwrap()
    } catch (error) {
      console.error('Failed to update product:', error)
    }
  }

  const handleDeleteProduct = async (id) => {
    try {
      await deleteProduct(id).unwrap()
    } catch (error) {
      console.error('Failed to delete product:', error)
    }
  }

  if (isLoading) return <div>Loading...</div>
  if (error) return <div>Error: {error.message}</div>

  return (
    <div>
      {products?.map(product => (
        <div key={product.id}>
          <span>{product.name}</span>
          <button onClick={() => handleUpdateProduct(product.id, { name: 'Updated' })}>
            Update
          </button>
          <button onClick={() => handleDeleteProduct(product.id)}>
            Delete
          </button>
        </div>
      ))}
      <button onClick={() => handleCreateProduct({ name: 'New Product', price: 10 })}>
        Add Product
      </button>
    </div>
  )
}

// Auth Example
const LoginComponent = () => {
  const [loginSuperAdmin, { isLoading }] = useLoginSuperAdminMutation()

  const handleLogin = async (credentials) => {
    try {
      const result = await loginSuperAdmin(credentials).unwrap()
      // Auth state automatically updated via matcher in authSlice
      console.log('Login successful:', result)
    } catch (error) {
      console.error('Login failed:', error)
    }
  }

  return (
    <button 
      onClick={() => handleLogin({ email: 'admin@test.com', password: 'password' })}
      disabled={isLoading}
    >
      {isLoading ? 'Logging in...' : 'Login'}
    </button>
  )
}

// Sales with Parameters Example
const SalesComponent = () => {
  const { data: sales, error, isLoading } = useGetSalesQuery({ 
    page: 1, 
    limit: 10,
    startDate: '2024-01-01'
  })
  const [createSale] = useCreateSaleMutation()

  const handleCreateSale = async (saleData) => {
    try {
      await createSale(saleData).unwrap()
    } catch (error) {
      console.error('Failed to create sale:', error)
    }
  }

  if (isLoading) return <div>Loading sales...</div>
  if (error) return <div>Error loading sales</div>

  return (
    <div>
      {sales?.map(sale => (
        <div key={sale.id}>{sale.total}</div>
      ))}
    </div>
  )
}

// Conditional Query Example
const ConditionalQueryComponent = ({ productId }) => {
  const { data: product } = useSearchByBarcodeQuery(productId, {
    skip: !productId, // Skip query if no productId
  })

  return product ? <div>{product.name}</div> : null
}

export { ProductsComponent, LoginComponent, SalesComponent, ConditionalQueryComponent }