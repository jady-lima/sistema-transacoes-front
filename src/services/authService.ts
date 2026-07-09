export interface LoginData{
    email:string
    password: string
}

export async function login(data: LoginData) {
    const response = await fetch('/api/login', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
        }, 
        body: JSON.stringify(data),
    })

    const result = await response.json()

    if(!response.ok) {
        throw new Error(result.message || 'Erro ao realizar login do usuário')
    }

    return result
}

export async function logout() {
    const token = localStorage.getItem('token')

    const response = await fetch('/api/logout', {
        method: 'POST',
        headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${token}`,
        },
    })

    const result = await response.json()

    if (!response.ok) {
        throw new Error(result.message || 'Erro ao realizar logout')
    }

    localStorage.removeItem('token')
    localStorage.removeItem('user')

    return result
}