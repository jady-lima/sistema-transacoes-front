export interface TransactionData{
    number: string
    agency: string
    amount: number
    type: string
}

export async function getClientHome() {
    const token = localStorage.getItem('token')

    const response = await fetch('/api/cliente/contas', {
        method: 'GET',
        headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${token}`,
        },
    })

    const result = await response.json()

    if (!response.ok) {
        throw new Error(result.message || 'Erro ao carregar dados do cliente')
    }

    return result
}

export async function addNewTransaction(data: TransactionData) {
    const token = localStorage.getItem('token')

    const response = await fetch('/api/cliente/contas/transacao', {
        method: 'POST',
        headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
    })

    const result = await response.json()

    if(!response.ok) {
        throw new Error(result.message || 'Erro ao realizar transação financeira')
    }

    return result
}