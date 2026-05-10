const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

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
