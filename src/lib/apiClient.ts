import type {
    AuthUser,
    DashboardSummary,
    ExportFormat,
    Project,
    Requirement,
    SavedTestCase,
    UserProfile,
} from '../types'
import { clearStoredAuthToken, getStoredAuthToken } from '../services/storage'

const env = import.meta.env as Record<string, string | undefined>
const RAW_BASE_URL =
    env.NEXT_PUBLIC_API_BASE_URL ||
    env.VITE_API_BASE_URL ||
    'http://localhost:8072'
const NORMALIZED_BASE_URL = RAW_BASE_URL.replace(/\/$/, '')
const DEV_GATEWAY_URLS = new Set([
    'http://localhost:8072',
    'http://127.0.0.1:8072',
])
const BASE_URL =
    import.meta.env.DEV && DEV_GATEWAY_URLS.has(NORMALIZED_BASE_URL)
        ? ''
        : NORMALIZED_BASE_URL

type StatusEnvelope = {
    statusCode: string
    statusMsg: string
}

type RequestOptions = RequestInit & {
    skipAuth?: boolean
}

class ApiRequestError extends Error {
    status: number

    constructor(message: string, status: number) {
        super(message)
        this.name = 'ApiRequestError'
        this.status = status
    }
}

function getErrorMessage(data: unknown, fallback: string) {
    if (!data) return fallback
    if (typeof data === 'string') return data || fallback
    if (typeof data === 'object') {
        const record = data as Record<string, unknown>
        return (
            String(
                record.errorMessage ??
                    record.statusMsg ??
                    record.message ??
                    record.error ??
                    fallback
            ) || fallback
        )
    }
    return fallback
}

// Extracts the human-readable message from auth endpoints that return { message: "..." }
function extractMessage(data: unknown, fallback: string): string {
    if (!data) return fallback
    if (typeof data === 'string') return data || fallback
    if (typeof data === 'object') {
        const record = data as Record<string, unknown>
        const msg = record.message ?? record.statusMsg ?? record.errorMessage
        if (msg !== undefined && msg !== null) return String(msg) || fallback
    }
    return fallback
}

function normalizeTestCase(testCase: SavedTestCase): SavedTestCase {
    return {
        ...testCase,
        type: testCase.type.toLowerCase() as SavedTestCase['type'],
    }
}

function isNotFoundError(error: unknown) {
    return error instanceof ApiRequestError && error.status === 404
}

async function readResponse(response: Response) {
    if (response.status === 204) return undefined

    const bodyText = await response.text()
    if (!bodyText) return undefined

    const contentType = response.headers.get('content-type') ?? ''
    if (contentType.includes('application/json')) {
        try {
            return JSON.parse(bodyText)
        } catch {
            return bodyText
        }
    }

    if (bodyText.trim().startsWith('{') || bodyText.trim().startsWith('[')) {
        try {
            return JSON.parse(bodyText)
        } catch {
            return bodyText
        }
    }

    return bodyText
}

async function apiRequest<T>(
    endpoint: string,
    options: RequestOptions = {}
): Promise<T> {
    const token = getStoredAuthToken()
    const headers = new Headers(options.headers)

    if (!headers.has('Accept')) headers.set('Accept', 'application/json')
    if (options.body && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json')
    }
    if (token && !options.skipAuth) {
        headers.set('Authorization', `Bearer ${token}`)
    }

    const response = await fetch(`${BASE_URL}${endpoint}`, {
        ...options,
        headers,
    })
    const data = await readResponse(response)

    if (!response.ok) {
        if (response.status === 401 && !options.skipAuth) {
            clearStoredAuthToken()
        }

        throw new ApiRequestError(
            response.status === 401 && !options.skipAuth
                ? 'Session expired. Please sign in again.'
                : getErrorMessage(data, `HTTP ${response.status}`),
            response.status
        )
    }

    return data as T
}

async function downloadRequest(endpoint: string, fallbackName: string) {
    const token = getStoredAuthToken()
    const headers = new Headers()
    if (token) headers.set('Authorization', `Bearer ${token}`)

    const response = await fetch(`${BASE_URL}${endpoint}`, { headers })
    if (!response.ok) {
        const data = await readResponse(response)
        if (response.status === 401) {
            clearStoredAuthToken()
        }
        throw new ApiRequestError(
            response.status === 401
                ? 'Session expired. Please sign in again.'
                : getErrorMessage(data, `HTTP ${response.status}`),
            response.status
        )
    }

    const blob = await response.blob()
    const disposition = response.headers.get('content-disposition') ?? ''
    const match = /filename="?([^";]+)"?/i.exec(disposition)
    const filename = match?.[1] ?? fallbackName

    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = filename
    document.body.appendChild(anchor)
    anchor.click()
    anchor.remove()
    URL.revokeObjectURL(url)
}

export const authApi = {
    signUp: (body: {
        username: string
        email: string
        password: string
        jobDescription: string
    }) =>
        apiRequest<unknown>('/testcasegenerator/auth/api/auth/signup', {
            method: 'POST',
            body: JSON.stringify(body),
            skipAuth: true,
        }).then((data) =>
            extractMessage(data, 'Account created successfully')
        ),

    signIn: (body: { email: string; password: string; rememberMe: boolean }) =>
        apiRequest<AuthUser>('/testcasegenerator/auth/api/auth/signin', {
            method: 'POST',
            body: JSON.stringify(body),
            skipAuth: true,
        }),

    resendVerificationCode: (body: { email: string }) =>
        apiRequest<unknown>(
            '/testcasegenerator/auth/api/auth/resend-verification-code',
            {
                method: 'POST',
                body: JSON.stringify(body),
                skipAuth: true,
            }
        ).then((data) =>
            extractMessage(data, 'Verification code sent successfully')
        ),

    verifyEmail: (body: { email: string; code: string }) =>
        apiRequest<unknown>('/testcasegenerator/auth/api/auth/verify-email', {
            method: 'POST',
            body: JSON.stringify(body),
            skipAuth: true,
        }).then((data) =>
            extractMessage(data, 'Email verified successfully')
        ),

    forgotPassword: (body: { email: string }) =>
        apiRequest<unknown>('/testcasegenerator/auth/api/auth/forgot-password', {
            method: 'POST',
            body: JSON.stringify(body),
            skipAuth: true,
        }).then((data) =>
            extractMessage(data, 'Password reset code sent to your email')
        ),

    resetPassword: (body: {
        email: string
        code: string
        newPassword: string
    }) =>
        apiRequest<unknown>('/testcasegenerator/auth/api/auth/reset-password', {
            method: 'POST',
            body: JSON.stringify(body),
            skipAuth: true,
        }).then((data) =>
            extractMessage(data, 'Password reset successfully')
        ),

    getProfile: () =>
        apiRequest<UserProfile>('/testcasegenerator/auth/api/auth/profile'),

    updateProfile: (body: { username: string; jobDescription: string }) =>
        apiRequest<UserProfile>('/testcasegenerator/auth/api/auth/profile', {
            method: 'PUT',
            body: JSON.stringify(body),
        }),

    changePassword: (body: { currentPassword: string; newPassword: string }) =>
        apiRequest<unknown>('/testcasegenerator/auth/api/auth/change-password', {
            method: 'PATCH',
            body: JSON.stringify(body),
        }).then((data) =>
            extractMessage(data, 'Password changed successfully')
        ),

    getDashboard: () =>
        apiRequest<DashboardSummary>(
            '/testcasegenerator/auth/api/auth/dashboard'
        ),

    exportDashboard: (format: Extract<ExportFormat, 'pdf' | 'word'>) =>
        downloadRequest(
            `/testcasegenerator/auth/api/auth/dashboard/export?format=${format}`,
            `dashboard.${format === 'word' ? 'docx' : format}`
        ),

    logout: () =>
        apiRequest<unknown>('/testcasegenerator/auth/api/auth/logout', {
            method: 'POST',
        }).then((data) =>
            extractMessage(data, 'Signed out successfully')
        ),
}

export const projectsApi = {
    create: (body: { name: string; description: string }) =>
        apiRequest<StatusEnvelope>('/testcasegenerator/projects/api/create', {
            method: 'POST',
            body: JSON.stringify(body),
        }),

    fetchAll: () =>
        apiRequest<Project[]>('/testcasegenerator/projects/api/fetch-all'),

    fetchOne: (id: number) =>
        apiRequest<Project>(`/testcasegenerator/projects/api/fetch/${id}`),

    search: (keyword: string) =>
        apiRequest<Project[]>(
            `/testcasegenerator/projects/api/search?keyword=${encodeURIComponent(keyword)}`
        ),

    update: (id: number, body: { name: string; description: string }) =>
        apiRequest<StatusEnvelope>(
            `/testcasegenerator/projects/api/update/${id}`,
            {
                method: 'PUT',
                body: JSON.stringify(body),
            }
        ),

    delete: (id: number) =>
        apiRequest<StatusEnvelope>(
            `/testcasegenerator/projects/api/delete/${id}`,
            {
                method: 'DELETE',
            }
        ),
}

export const requirementsApi = {
    create: (body: { title: string; userStory: string; projectId: number }) =>
        apiRequest<StatusEnvelope>(
            '/testcasegenerator/requirements/api/create',
            {
                method: 'POST',
                body: JSON.stringify(body),
            }
        ),

    fetchAll: (projectId: number) =>
        apiRequest<Requirement[]>(
            `/testcasegenerator/requirements/api/fetch-all?projectId=${projectId}`
        ),

    fetchOne: (id: number) =>
        apiRequest<Requirement>(
            `/testcasegenerator/requirements/api/fetch/${id}`
        ),

    update: (
        id: number,
        body: { title: string; userStory: string; projectId: number }
    ) =>
        apiRequest<StatusEnvelope>(
            `/testcasegenerator/requirements/api/update/${id}`,
            {
                method: 'PUT',
                body: JSON.stringify(body),
            }
        ),

    delete: (id: number) =>
        apiRequest<StatusEnvelope>(
            `/testcasegenerator/requirements/api/delete/${id}`,
            {
                method: 'DELETE',
            }
        ),

    generateTestCases: (requirementId: number) =>
        apiRequest<{ testCases: SavedTestCase[] }>(
            `/testcasegenerator/requirements/api/${requirementId}/generate-testcases`,
            { method: 'POST' }
        ).then((data) => ({
            testCases: data.testCases.map(normalizeTestCase),
        })),

    fetchTestCases: (requirementId: number) =>
        apiRequest<SavedTestCase[]>(
            `/testcasegenerator/requirements/api/${requirementId}/testcases`
        )
            .then((data) => data.map(normalizeTestCase))
            .catch((error: unknown) => {
                if (isNotFoundError(error)) return []
                throw error
            }),

    fetchProjectTestCases: (projectId: number) =>
        apiRequest<SavedTestCase[]>(
            `/testcasegenerator/requirements/api/project/${projectId}/testcases`
        )
            .then((data) => data.map(normalizeTestCase))
            .catch((error: unknown) => {
                if (isNotFoundError(error)) return []
                throw error
            }),

    deleteTestCases: (requirementId: number) =>
        apiRequest<StatusEnvelope>(
            `/testcasegenerator/requirements/api/${requirementId}/testcases`,
            { method: 'DELETE' }
        ),
}

export const testCasesApi = {
    createBatch: (body: {
        userId: number
        projectId: number
        requirementId: number
        testcases: Omit<SavedTestCase, 'id'>[]
    }) =>
        apiRequest<StatusEnvelope>('/testcasegenerator/testcases/api/create', {
            method: 'POST',
            body: JSON.stringify({
                ...body,
                testcases: body.testcases.map((testCase) => ({
                    ...testCase,
                    type: testCase.type.toUpperCase(),
                })),
            }),
        }),

    fetchByRequirement: (requirementId: number) =>
        apiRequest<SavedTestCase[]>(
            `/testcasegenerator/testcases/api/requirements/${requirementId}`
        )
            .then((data) => data.map(normalizeTestCase))
            .catch((error: unknown) => {
                if (isNotFoundError(error)) return []
                throw error
            }),

    fetchByProject: (projectId: number) =>
        apiRequest<SavedTestCase[]>(
            `/testcasegenerator/testcases/api/projects/${projectId}`
        )
            .then((data) => data.map(normalizeTestCase))
            .catch((error: unknown) => {
                if (isNotFoundError(error)) return []
                throw error
            }),

    fetchOne: (testcaseId: number) =>
        apiRequest<SavedTestCase>(
            `/testcasegenerator/testcases/api/${testcaseId}`
        ).then(normalizeTestCase),

    exportTestcase: (testcaseId: number, format: ExportFormat) =>
        downloadRequest(
            `/testcasegenerator/testcases/api/${testcaseId}/export?format=${format}`,
            `testcase-${testcaseId}.${format === 'word' ? 'docx' : format}`
        ),

    exportRequirement: (requirementId: number, format: ExportFormat) =>
        downloadRequest(
            `/testcasegenerator/testcases/api/requirements/${requirementId}/export?format=${format}`,
            `requirement-${requirementId}.${format === 'word' ? 'docx' : format}`
        ),

    exportProject: (projectId: number, format: ExportFormat) =>
        downloadRequest(
            `/testcasegenerator/testcases/api/projects/${projectId}/export?format=${format}`,
            `project-${projectId}.${format === 'word' ? 'docx' : format}`
        ),

    delete: (testcaseId: number) =>
        apiRequest<StatusEnvelope>(
            `/testcasegenerator/testcases/api/${testcaseId}`,
            { method: 'DELETE' }
        ),

    deleteByRequirement: (requirementId: number) =>
        apiRequest<StatusEnvelope>(
            `/testcasegenerator/testcases/api/requirements/${requirementId}`,
            { method: 'DELETE' }
        ),
}
