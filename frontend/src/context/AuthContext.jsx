import { createContext, useContext, useState } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('medislot_user') || 'null'))
  const [token, setToken] = useState(() => localStorage.getItem('medislot_token') || '')
  const [role, setRole] = useState(() => localStorage.getItem('medislot_role') || '')

  const login = (loginUser, loginToken) => {
    setUser(loginUser)
    setToken(loginToken)
    setRole(loginUser.role)
    localStorage.setItem('medislot_user', JSON.stringify(loginUser))
    localStorage.setItem('medislot_token', loginToken)
    localStorage.setItem('medislot_role', loginUser.role)
  }

  const logout = () => {
    setUser(null)
    setToken('')
    setRole('')
    localStorage.removeItem('medislot_user')
    localStorage.removeItem('medislot_token')
    localStorage.removeItem('medislot_role')
  }

  return <AuthContext.Provider value={{ user, token, role, login, logout }}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
