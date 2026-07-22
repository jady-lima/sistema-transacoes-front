export interface AdminAccountUser {
    id: number
    name: string
    email: string
}

export interface AdminAccountClient {
    id: number
    user: AdminAccountUser
}

export interface AdminAccount {
    id: number
    number: string
    agency: string
    balance_cents?: number
    status?: string
    client: AdminAccountClient
}

export interface AdminHomeResponse {
    accounts: AdminAccount[]
}

interface ApiErrorResponse {
    message?: string
}

export async function getAdminHome(): Promise<AdminHomeResponse> {
    const token = localStorage.getItem('token')

    const response = await fetch('/api/admin/contas', {
        method: 'GET',
        headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${token}`,
        },
    })

    const result = await response.json() as AdminHomeResponse & ApiErrorResponse
    if (!response.ok) {
        throw new Error(result.message || 'Erro ao carregar dados do admin')
    }

    return result
}