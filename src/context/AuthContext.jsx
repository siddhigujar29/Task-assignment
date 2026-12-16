import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import {
  authApi,
  clearStoredAuth,
  getStoredAuth,
  saveStoredAuth,
  setUnauthorizedHandler,
} from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getStoredAuth()?.user || null)
  const [loading, setLoading] = useState(() => Boolean(getStoredAuth()?.accessToken))

  const forceLogout = useCallback(() => {
    clearStoredAuth()
    setUser(null)
  }, [])

  useEffect(() => {
    setUnauthorizedHandler(forceLogout)
    return () => setUnauthorizedHandler(null)
  }, [forceLogout])

  useEffect(() => {
    const stored = getStoredAuth()
    if (!stored?.accessToken) {
      return
    }

    let cancelled = false
    authApi
      .me()
      .then((res) => {
        if (cancelled) return
        const freshUser = res.data.user
        setUser(freshUser)
        const latest = getStoredAuth()
        if (latest) {
          saveStoredAuth({ ...latest, user: freshUser }, latest.rememberMe)
        }
      })
      .catch(() => {
        if (!cancelled) {
          forceLogout()
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [forceLogout])

  const signIn = async (email, password, rememberMe = false) => {
    const res = await authApi.login({ email, password })
    const authData = {
      accessToken: res.data.accessToken,
      refreshToken: res.data.refreshToken,
      user: res.data.user,
    }
    saveStoredAuth(authData, rememberMe)
    setUser(res.data.user)
    return res
  }

  const signUp = async (payload) => {
    return authApi.register(payload)
  }

  const signOut = async () => {
    const stored = getStoredAuth()
    try {
      if (stored?.accessToken) {
        await authApi.logout(stored.refreshToken || '')
      }
    } catch {
      // Clear local session even if server token already expired.
    } finally {
      forceLogout()
    }
  }

  const value = {
    user,
    loading,
    isAuthenticated: Boolean(user),
    isAdmin: user?.role === 'Admin',
    signIn,
    signUp,
    signOut,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider.')
  }
  return ctx
}
