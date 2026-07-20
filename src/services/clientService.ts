export type TransactionDirection = 'credit' | 'debit'
export type TransactionOperation = 'deposit' | 'withdrawal' | 'transfer'
export type AccountStatus = 'active' | 'blocked' | 'closed'

export interface AccountData {
    phone: string
    cpf: string
}

export interface AmountData {
    amount: string
}

export interface TransferData extends AmountData {
    destination_account_number: string
    destination_agency: string
}

export interface Account {
    id: number
    number: string
    agency: string
    balance: string
    balance_cents: number
    status: AccountStatus
}

export interface Transaction {
    id: number
    direction: TransactionDirection
    operation: TransactionOperation
    amount: string
    amount_cents: number
    reference_id: string | null
    created_at: string
}

export interface ClientHomeResponse {
    account: Account
    transactions: Transaction[]
}

export interface FinancialOperationResponse {
    message: string
    reference_id: string
    account: Account
}

interface ApiErrorResponse {
    message?: string
    errors?: Record<string, string[]>
}

async function apiRequest<T>(path: string, options: RequestInit = {},): Promise<T> {
    const token = localStorage.getItem('token')
    const headers = new Headers(options.headers)

    headers.set('Accept', 'application/json')

    if (options.body) {
        headers.set('Content-Type', 'application/json')
    }

    if (token) {
        headers.set('Authorization', `Bearer ${token}`)
    }

    const response = await fetch(`/api${path}`, {
        ...options,
        headers,
    })

    const result = await response.json().catch(() => ({})) as T & ApiErrorResponse

    if (!response.ok) {
        const validationMessage = result.errors
            ? Object.values(result.errors).flat()[0]
            : undefined

        throw new Error(validationMessage || result.message || 'Não foi possível concluir a operação.',)
    }

    return result
}

export function getClientHome(): Promise<ClientHomeResponse> {
    return apiRequest<ClientHomeResponse>(
        '/cliente/contas',
    )
}

export function createDeposit(data: AmountData,): Promise<FinancialOperationResponse> {
    return apiRequest<FinancialOperationResponse>(
        '/cliente/contas/depositos',
        {
            method: 'POST',
            body: JSON.stringify(data),
        },
    )
}

export function createWithdrawal(data: AmountData,): Promise<FinancialOperationResponse> {
    return apiRequest<FinancialOperationResponse>(
        '/cliente/contas/saques',
        {
            method: 'POST',
            body: JSON.stringify(data),
        },
    )
}

export function createTransfer(data: TransferData,): Promise<FinancialOperationResponse> {
    return apiRequest<FinancialOperationResponse>(
        '/cliente/contas/transferencias',
        {
            method: 'POST',
            body: JSON.stringify(data),
        },
    )
}

export function addNewAccount(data: AccountData,) {
    return apiRequest(
        '/cliente/contas',
        {
            method: 'POST',
            body: JSON.stringify(data),
        },
    )
}