const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

export const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', 'Freesize']
export const SMALL_SIZES = ['XS', 'S', 'M']
export const LARGE_SIZES = ['L', 'XL', 'XXL', '3XL', 'Freesize']

export function getSizeCategory(size) {
  if (SMALL_SIZES.includes(size)) return 'small'
  if (LARGE_SIZES.includes(size)) return 'large'
  return 'small'
}

export function getPriceForSize(product, size) {
  const sizeCategory = getSizeCategory(size)
  if (sizeCategory === 'large' && product?.largeSizesPrice) {
    return product.largeSizesPrice
  }
  return product?.discountedPrice ?? product?.price ?? 0
}

export function getPriceIncrementPercentage(product) {
  if (!product?.largeSizesPrice) return 0
  const basePrice = product?.discountedPrice ?? product?.price ?? 0
  const increment = product.largeSizesPrice - basePrice
  if (basePrice === 0) return 0
  return Math.round((increment / basePrice) * 100)
}

async function request(path, payload, method = 'POST') {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
    },
    body: payload ? JSON.stringify(payload) : undefined,
  })

  const body = await response.json()

  if (!response.ok) {
    throw new Error(body.message || 'Request failed')
  }

  return body
}

// Auth endpoints
export function loginUser(payload) {
  return request('/auth/login', payload)
}

export function signupUser(payload) {
  return request('/auth/signup', payload)
}

export async function updateUserProfile(userId, payload) {
  if (!userId) {
    throw new Error('User ID is required')
  }
  const response = await fetch(`${API_BASE_URL}/auth/profile/${userId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })

  const body = await response.json()

  if (!response.ok) {
    throw new Error(body.message || 'Failed to update profile')
  }

  return body
}

// Product endpoints
export async function getAllProducts() {
  return request('/products', null, 'GET')
}

export async function getProductsByGender(gender) {
  if (!['male', 'female'].includes(gender)) {
    throw new Error('Invalid gender. Must be male or female.')
  }
  return request(`/products/gender/${gender}`, null, 'GET')
}

export async function getProductById(id) {
  if (!id) {
    throw new Error('Product ID is required')
  }
  return request(`/products/${id}`, null, 'GET')
}

export async function createProduct(payload) {
  return request('/products', payload, 'POST')
}

export async function updateProduct(id, payload) {
  if (!id) {
    throw new Error('Product ID is required')
  }
  const response = await fetch(`${API_BASE_URL}/products/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })

  const body = await response.json()

  if (!response.ok) {
    throw new Error(body.message || 'Failed to update product')
  }

  return body
}

export async function deleteProduct(id) {
  if (!id) {
    throw new Error('Product ID is required')
  }
  const response = await fetch(`${API_BASE_URL}/products/${id}`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
    },
  })

  const body = await response.json()

  if (!response.ok) {
    throw new Error(body.message || 'Failed to delete product')
  }

  return body
}

// Offers endpoints
export function getOffersFromLocalStorage() {
  try {
    const offers = localStorage.getItem('ecommerce_offers')
    return offers ? JSON.parse(offers) : []
  } catch {
    return []
  }
}

export function saveOffersToLocalStorage(offers) {
  localStorage.setItem('ecommerce_offers', JSON.stringify(offers))
}

// Seasonal sales mapping (saleId -> { applicableProductIds: [...] })
export function getSeasonalSalesMappingFromLocalStorage() {
  try {
    const map = localStorage.getItem('ecommerce_seasonal_sales')
    return map ? JSON.parse(map) : {}
  } catch {
    return {}
  }
}

export function saveSeasonalSalesMappingToLocalStorage(mapping) {
  localStorage.setItem('ecommerce_seasonal_sales', JSON.stringify(mapping))
}

// Order endpoints
export async function createOrder(payload) {
  if (!payload.userId || !payload.items || !payload.orderId || !payload.shippingAddress) {
    throw new Error('Missing required order fields')
  }
  return request('/orders', payload, 'POST')
}

export async function getUserOrders(userId) {
  if (!userId) {
    throw new Error('User ID is required')
  }
  const response = await fetch(`${API_BASE_URL}/orders/user/${userId}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  })

  const body = await response.json()

  if (!response.ok) {
    throw new Error(body.message || 'Failed to fetch orders')
  }

  return body
}

export async function getOrderById(orderId) {
  if (!orderId) {
    throw new Error('Order ID is required')
  }
  const response = await fetch(`${API_BASE_URL}/orders/${orderId}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  })

  const body = await response.json()

  if (!response.ok) {
    throw new Error(body.message || 'Failed to fetch order')
  }

  return body
}

export async function updateOrderStatus(orderId, status) {
  if (!orderId) {
    throw new Error('Order ID is required')
  }
  if (!status) {
    throw new Error('Status is required')
  }
  const response = await fetch(`${API_BASE_URL}/orders/${orderId}/status`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ status }),
  })

  const body = await response.json()

  if (!response.ok) {
    throw new Error(body.message || 'Failed to update order status')
  }

  return body
}
