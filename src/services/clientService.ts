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