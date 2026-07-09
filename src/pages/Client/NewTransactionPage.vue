<template>
  <div class="min-h-screen bg-slate-100">
    <header class="flex justify-between items-center p-6 bg-white border-b-2 border-slate-200">
        <div class="flex items-center gap-4">
            <h2 class="text-2xl font-semibold text-gray-500">
                HomePage
            </h2>
        </div>

        <button
            class="text-sm font-medium text-red-600 hover:text-red-800"
            @click="handleLogout"
        >
            Sair
        </button>
    </header>

    <main class="p-6 flex justify-center items-center">
        <section class="w-full max-w-md">
            <div class="w-full max-w-md bg-white rounded-lg shadow-sm border border-slate-200 p-6">
                <h3 class="text-lg flex justify-center items-center font-semibold text-gray-700 mb-4">
                    Nova transação
                </h3>

                <div class="flex flex-col gap-4">
                    <div class="flex flex-col gap-1">
                        <label class="text-sm font-medium text-gray-700">
                            Conta
                        </label>

                        <input
                            v-model="number"
                            type="text"
                            placeholder="Digite o número da conta"
                            class="border border-slate-300 px-3 py-2 rounded-md text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                        >
                    </div>

                    <div class="flex flex-col gap-1">
                        <label class="text-sm font-medium text-gray-700">
                            Agência
                        </label>

                        <input
                            v-model="agency"
                            type="text"
                            placeholder="Digite a agência"
                            class="border border-slate-300 px-3 py-2 rounded-md text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                        >
                    </div>

                    <div class="flex flex-col gap-1">
                        <label class="text-sm font-medium text-gray-700">
                            Valor
                        </label>

                        <input
                            v-model="amount"
                            type="number"
                            min="0"
                            step="0.01"
                            placeholder="R$ 0,00"
                            class="border border-slate-300 px-3 py-2 rounded-md text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                        >
                    </div>

                    <div class="flex flex-col gap-1">
                        <label class="text-sm font-medium text-gray-700">
                            Tipo de transação
                        </label>

                        <select
                            v-model="type"
                            class="border border-slate-300 px-3 py-2 rounded-md text-sm bg-white outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                        >
                            <option value="" disabled>Selecione o tipo</option>
                            <option value="credit">Crédito</option>
                            <option value="debit">Débito</option>
                        </select>
                    </div>

                    <p v-if="errorMessage" class="text-sm text-red-600 w-full max-w-xs">
                        {{ errorMessage }}
                    </p>

                    <button
                        type="button"
                        :disabled="loading"
                        @click="addTransaction"
                        class="w-full bg-blue-600 text-white text-sm font-medium rounded-md p-2.5 hover:bg-blue-700 transition-colors"
                    >
                        {{ loading ? 'Carregando...' : 'Efetuar transação' }}
                    </button>

                    <button
                        type="button"
                        class="text-sm font-medium text-gray-600 hover:text-gray-900"
                        @click="goBack"
                    >
                        Voltar
                    </button>
                </div>
            </div>
        </section>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { logout } from '../../services/authService'
import { getClientHome, addNewTransaction } from '../../services/clientService'

interface User {
    id: number
    name: string
    email: string
    role: string
    is_client: bool
}

const user = ref<User | null>(null)
const router = useRouter()

const number = ref('')
const agency = ref('')
const type = ref('')
const amount = ref('')
const loading = ref(false)
const errorMessage = ref('')

onMounted(() => {
    const userStorage = localStorage.getItem('user')
    console.log(userStorage)

    if (userStorage) {
        user.value = JSON.parse(userStorage)
    }
})

async function handleLogout() {
    try {
        await logout()

        router.push('/')
    } catch (error) {
        console.error('Erro ao sair:', error)

        localStorage.removeItem('token')
        localStorage.removeItem('user')

        router.push('/')
    }
}

async function addTransaction() {
    try {
        loading.value = true
        errorMessage.value = ''

        const response = await addNewTransaction({
            number: number.value,
            agency: agency.value,
            amount: Number(amount.value),
            type: type.value
        })

        router.push('/cliente/home')

    } catch (error) {
        if (error instanceof Error) {
            errorMessage.value = error.message
        } else {
            errorMessage.value = 'Erro inesperado ao realizar transação.'
        }
    } finally {
        loading.value = false
    }
}

function goBack() {
    router.back()
}
</script>