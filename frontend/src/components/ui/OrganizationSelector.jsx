import { useState, useEffect } from 'react'
import api from '../utils/api'

export default function OrganizationSelector({ value, onChange, placeholder = "Enter organization ID" }) {
  const [organizations, setOrganizations] = useState([])
  const [loading, setLoading] = useState(false)
  const [showSuggestions, setShowSuggestions] = useState(false)

  useEffect(() => {
    if (value && value.length > 2) {
      searchOrganizations(value)
    } else {
      setOrganizations([])
      setShowSuggestions(false)
    }
  }, [value])

  const searchOrganizations = async (query) => {
    setLoading(true)
    try {
      const response = await api.get(`/api/v1/public/organizations/search?q=${query}`)
      setOrganizations(response.data.organizations || [])
      setShowSuggestions(true)
    } catch (error) {
      console.error('Failed to search organizations:', error)
      setOrganizations([])
    } finally {
      setLoading(false)
    }
  }

  const handleSelect = (org) => {
    onChange(org.id)
    setShowSuggestions(false)
  }

  return (
    <div className="relative">
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => value && value.length > 2 && setShowSuggestions(true)}
        onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
        className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
        placeholder={placeholder}
      />
      
      {loading && (
        <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
        </div>
      )}

      {showSuggestions && organizations.length > 0 && (
        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
          {organizations.map((org) => (
            <button
              key={org.id}
              type="button"
              onClick={() => handleSelect(org)}
              className="w-full px-4 py-3 text-left hover:bg-gray-50 focus:bg-gray-50 focus:outline-none"
            >
              <div className="font-medium text-gray-900">{org.name}</div>
              <div className="text-sm text-gray-500">{org.id}</div>
            </button>
          ))}
        </div>
      )}

      {showSuggestions && organizations.length === 0 && !loading && value && value.length > 2 && (
        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg p-4">
          <div className="text-gray-500 text-center">No organizations found</div>
        </div>
      )}
    </div>
  )
}