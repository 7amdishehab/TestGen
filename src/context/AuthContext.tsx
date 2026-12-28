import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { AuthUser } from '../types'
import { ROUTES } from '../constants/routes'
import { AuthContext } from './authCore'
import { authApi } from '../lib/apiClient'
import {
    clearStoredAuthToken,
    SESSION_EXPIRED_EVENT,
    setStoredAuthToken,
} from '../services/storage'

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<AuthUser | null>(() => {
        if (typeof window === 'undefined') return null
        const stored = localStorage.getItem('testgen_user')
        if (!stored) return null
        try {
            return JSON.parse(stored) as AuthUser
        } catch {
            return null
        }
    })
    const navigate = useNavigate()

    // A rejected token must also end the signed-in state, or the user stays
    // on pages where every request fails.
    useEffect(() => {
        function endSession() {
            localStorage.removeItem('testgen_user')
            setUser(null)
        }
        window.addEventListener(SESSION_EXPIRED_EVENT, endSession)
        return () =>
            window.removeEventListener(SESSION_EXPIRED_EVENT, endSession)
    }, [])

    const login = useCallback((userData: AuthUser) => {
        localStorage.setItem('testgen_user', JSON.stringify(userData))
        setStoredAuthToken(userData.token)
        setUser(userData)
    }, [])

    const logout = useCallback(async () => {
        try {
            await authApi.logout()
        } catch {
            // The local session ends even when the server cannot be reached.
        } finally {
            localStorage.removeItem('testgen_user')
            clearStoredAuthToken()
            setUser(null)
            navigate(ROUTES.signIn)
        }
    }, [navigate])

    const value = useMemo(
        () => ({
            user,
            login,
            logout,
            isAuthenticated: !!user,
        }),
        [login, logout, user]
    )

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
