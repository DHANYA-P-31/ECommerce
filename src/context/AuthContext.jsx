import { useState } from 'react'
import { AuthContext } from './auth-context'
import { loginUser, signupUser } from '../utils/api'

function readStoredUser() {
  const raw = localStorage.getItem('ecom_user')

  if (!raw) {
    return null
  }

  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => readStoredUser())
  const [token, setToken] = useState(() => localStorage.getItem('ecom_token') || '')

  const isLoggedIn = Boolean(token && user)

  const login = async (payload) => {
    const response = await loginUser(payload)
    setUser(response.user)
    setToken(response.token)
    localStorage.setItem('ecom_user', JSON.stringify(response.user))
    localStorage.setItem('ecom_token', response.token)
    return response.user
  }

  const signup = async (payload) => {
    await signupUser(payload)
    return login(payload)
  }

  const logout = () => {
    setUser(null)
    setToken('')
    localStorage.removeItem('ecom_user')
    localStorage.removeItem('ecom_token')
  }

  const value = {
    user,
    token,
    isLoggedIn,
    login,
    signup,
    logout,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
