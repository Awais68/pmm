import { useState, useCallback } from 'react'
import { useAuthStore } from '@/store/authStore'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'

interface UseApiOptions {
    showSuccessToast?: boolean
    showErrorToast?: boolean
    successMessage?: string
}

export function useApi<T = any>() {
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const { token, logout } = useAuthStore()
    const router = useRouter()

    const execute = useCallback(
        async (
            url: string,
            options: RequestInit = {},
            apiOptions: UseApiOptions = {}
        ): Promise<T | null> => {
            const {
                showSuccessToast = false,
                showErrorToast = true,
                successMessage = 'Success!',
            } = apiOptions

            setLoading(true)
            setError(null)

            try {
                const headers: Record<string, string> = {
                    'Content-Type': 'application/json',
                    ...(options.headers as Record<string, string> || {}),
                }

                if (token) {
                    headers['Authorization'] = `Bearer ${token}`
                }

                const response = await fetch(url, {
                    ...options,
                    headers,
                })

                const data = await response.json()

                if (!response.ok) {
                    if (response.status === 401) {
                        logout()
                        router.push('/login')
                        toast.error('Session expired. Please login again.')
                        return null
                    }
                    throw new Error(data.error || 'Something went wrong')
                }

                if (showSuccessToast) {
                    toast.success(successMessage)
                }

                setLoading(false)
                return data.data || data
            } catch (err: any) {
                const errorMessage = err.message || 'An error occurred'
                setError(errorMessage)
                if (showErrorToast) {
                    toast.error(errorMessage)
                }
                setLoading(false)
                return null
            }
        },
        [token, logout, router]
    )

    return { execute, loading, error }
}
