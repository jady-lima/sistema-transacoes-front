<template>
  <div class="min-h-screen bg-slate-100">
    <header class="flex justify-between items-center p-6 bg-white border-b-2 border-slate-200">
        <h2 class="text-2xl font-semibold text-gray-500">
            HomePage
        </h2>

        <button
            class="text-sm font-medium text-red-600 hover:text-red-800"
            @click="handleLogout"
        >
            Sair
        </button>
    </header>

    <main class="p-6 flex flex-col gap-6">
      <section class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div class="bg-white rounded-lg shadow-sm p-5 border border-slate-200">
            <h3 class="text-lg font-semibold text-gray-700 mb-3">
                Informações do usuário
            </h3>

            <p class="text-sm text-gray-600">
                <strong>Nome:</strong> {{ user?.name }}
            </p>

            <p class="text-sm text-gray-600">
                <strong>E-mail:</strong> {{ user?.email }}
            </p>

            <p class="text-sm text-gray-600">
                <strong>Tipo:</strong> {{ user?.role }}
            </p>

            <p class="text-sm text-gray-600">
                <strong>Status conta: </strong> {{ user?.is_client ? 'Ativo' : 'Inativo' }}
            </p>
        </div>

        <div v-if="user?.is_client" class="flex flex-row justify-between bg-white rounded-lg shadow-sm p-5 border border-slate-200">
            <div class="flex flex-col">
                <p class="text-sm text-gray-600">
                    <strong>Conta:</strong> {{ number }}
                </p>

                <p class="text-sm text-gray-600">
                    <strong>Agência:</strong> {{ agency }}
                </p>
            </div>

            <div class="flex flex-col">
                <h3 class="text-md font-semibold text-gray-700 mb-3">
                    Saldo atual
                </h3>

                <p class="text-2xl font-bold text-green-600">
                    R$ {{ balance }}
                </p>
            </div>
        </div>

        <div v-else class="bg-white rounded-lg shadow-sm p-5 border border-slate-200">
            <h3 class="text-lg font-semibold text-gray-700 mb-4">
                Nova conta
            </h3>

            <div class="flex flex-col gap-3">
                <button 
                    @click="novaConta"
                    class="w-full bg-green-600 text-white text-sm rounded-md p-2 hover:bg-green-700"
                >
                    Criar conta
                </button>
            </div>
        </div>
      </section>

      <section v-if="user?.is_client" class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div class="lg:col-span-2 bg-white rounded-lg shadow-sm p-5 border border-slate-200">
            <div class="flex justify-between items-center mb-4">
                <h3 class="text-lg font-semibold text-gray-700">
                    Histórico de transações
                </h3>
            </div>

            <div v-if="transactions.length === 0" class="text-sm text-gray-500">
                Nenhuma transação encontrada.
            </div>

            <div v-else class="flex flex-col gap-3">
                <div
                    v-for="transaction in transactions"
                    :key="transaction.id"
                    class="flex justify-between items-center border-b pb-3"
                >
                    <div>
                        <p class="text-sm font-medium text-gray-700">
                            {{ transaction.type === 'credit' ? 'Depósito recebido' : 'Transferência enviada' }}
                        </p>

                        <p class="text-xs text-gray-500">
                            {{ formatDate(transaction.created_at) }}
                        </p>
                    </div>

                    <span
                        class="text-sm font-semibold"
                        :class="transaction.type === 'credit' ? 'text-green-600' : 'text-red-600'"
                    >
                        {{ transaction.type === 'credit' ? '+' : '-' }}
                        {{ transaction.amount }}
                    </span>
                </div>
            </div>
        </div>

        <div class="bg-white rounded-lg shadow-sm p-5 border border-slate-200">
            <h3 class="text-lg font-semibold text-gray-700 mb-4">
                Ações
            </h3>

            <div class="flex flex-col gap-3">
                <button 
                    class="w-full bg-blue-600 text-white text-sm rounded-md p-2 hover:bg-blue-700"
                    @click="novaTransacao"
                >
                    Nova transação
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
import { getClientHome } from '../../services/clientService'

interface User {
    id: number
    name: string
    email: string
    role: string
    is_client: bool
}

const balance = ref(0)
const number = ref('')
const agency = ref('')
const transactions = ref([])
const client = ref(null)
const user = ref<User | null>(null)
const router = useRouter()

onMounted(() => {
    const userStorage = localStorage.getItem('user')
    console.log(userStorage)

    if (userStorage) {
        user.value = JSON.parse(userStorage)
    }
})

onMounted(async () => {
    try {
        const response = await getClientHome()

        console.log(response)

        client.value = response.client
        balance.value = response.account.balance
        transactions.value = response.transactions
        number.value = response.account.number
        agency.value = response.account.agency
    } catch (error) {
        if (error instanceof Error) {
            console.log(errorMessage.value = error.message)
        } else {
            console.log('Erro inesperado ao buscar dados do usuário.')
        }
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

function formatDate(date: string) {
    return new Date(date).toLocaleDateString('pt-BR',{
        hour: '2-digit',
        minute: '2-digit',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
    })
}

function novaTransacao() {
    router.push('/cliente/nova-transacao')
}

function novaConta() {
    router.push('/cliente/nova-conta')
}
</script>