export interface LoginData {
    email: string
    password: string
}

export interface RegisterData {
    name: string
    email: string
    password: string
    role: string
}

export async function hashPassword(value: string) {
    const encoder = new TextEncoder()
    const data = encoder.encode(value)
    const hashBuffer = await crypto.subtle.digest('SHA-256', data)
    const hashArray = Array.from(new Uint8Array(hashBuffer))

    return hashArray.map((byte) => byte.toString(16).padStart(2, '0')).join('')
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

export async function register(data: RegisterData) {
    const response = await fetch('/api/register', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
        },
        body: JSON.stringify(data),
    })

    const result = await response.json()

    if (!response.ok) {
        throw new Error(result.message || 'Erro ao criar a conta')
    }

    return result
}