import { createContext, useContext, useState } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('ft_token'))
  const [user, setUser]   = useState(() => {
    try { return JSON.parse(localStorage.getItem('ft_user')) } catch { return null }
  })

  const login = (tokenValue, userData) => {
    localStorage.setItem('ft_token', tokenValue)
    localStorage.setItem('ft_user', JSON.stringify(userData))
    setToken(tokenValue)
    setUser(userData)
  }

  const logout = () => {
    localStorage.removeItem('ft_token')
    localStorage.removeItem('ft_user')
    setToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ token, user, login, logout, isAuthenticated: !!token }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
