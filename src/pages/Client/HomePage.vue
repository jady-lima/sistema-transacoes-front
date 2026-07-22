<template>
    <AuthenticatedLayout>
        <div class="flex flex-col gap-6">
            <p v-if="loading" class="rounded-lg border border-slate-200 bg-white p-5 text-sm text-gray-500">
                Carregando informações da conta...
            </p>

            <BaseAlert v-if="errorMessage" variant="error">
                {{ errorMessage }}
            </BaseAlert>

            <section v-if="!loading" class="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div class="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
                    <h3 class="mb-3 text-lg font-semibold text-gray-700">
                        Informações do usuário
                    </h3>

                    <div class="flex flex-col gap-1">
                        <p class="text-sm text-gray-600">
                            <strong>Nome:</strong>{{ user?.name }}
                        </p>

                        <p class="text-sm text-gray-600">
                            <strong>E-mail:</strong>{{ user?.email }}
                        </p>

                        <p class="text-sm text-gray-600">
                            <strong>Perfil:</strong>{{ user?.role }}
                        </p>
                    </div>
                </div>

                <div v-if="account" class="flex flex-col justify-between gap-5 rounded-lg border border-slate-200 bg-white p-5 shadow-sm sm:flex-row">
                    <div class="flex flex-col gap-1">
                        <p class="text-sm text-gray-600">
                            <strong>Conta:</strong> {{ account.number }}
                        </p>

                        <p class="text-sm text-gray-600">
                            <strong>Agência:</strong>{{ account.agency }}
                        </p>

                        <p class="text-sm text-gray-600">
                            <strong>Status:</strong>{{ accountStatusLabel }}
                        </p>
                    </div>

                    <div>
                        <h3 class="mb-2 text-sm font-semibold text-gray-700">
                            Saldo atual
                        </h3>

                        <p class="text-2xl font-bold text-green-600">
                            {{ formatCents(account.balance_cents) }}
                        </p>
                    </div>
                </div>

                <div v-else class="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
                    <h3 class="mb-4 text-lg font-semibold text-gray-700">
                        Nova conta
                    </h3>

                    <button @click="createAccount" class="w-full rounded-md bg-green-600 p-2 text-sm text-white hover:bg-green-700">
                        Criar conta
                    </button>
                </div>
            </section>

            <section v-if="account && !loading" class="grid grid-cols-1 gap-6 lg:grid-cols-3">
                <div class="rounded-lg border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
                    <div class="mb-4 flex items-center justify-between">
                        <h3 class="text-lg font-semibold text-gray-700">
                            Histórico de transações
                        </h3>

                        <span class="text-xs text-gray-500">
                          {{ transactions.length }} lançamento(s)
                        </span>
                    </div>

                    <div v-if="transactions.length === 0" class="text-sm text-gray-500">
                        Nenhuma transação encontrada.
                    </div>

                    <div v-else class="flex flex-col">
                        <article v-for="transaction in transactions" :key="transaction.id" class="flex items-center justify-between gap-4 border-b border-slate-100 py-4 last:border-b-0">
                            <div class="min-w-0">
                                <p class="text-sm font-medium text-gray-700">
                                    {{ transactionLabel(transaction) }}
                                </p>

                                <p class="text-xs text-gray-500">
                                    {{ formatDate(transaction.created_at) }}
                                </p>

                                <p v-if="transaction.reference_id" class="mt-1 truncate text-xs text-gray-400" :title="transaction.reference_id">
                                    Referência:{{ shortReference(transaction.reference_id) }}
                                </p>
                            </div>

                            <span class="shrink-0 text-sm font-semibold" :class=" transaction.direction === 'credit' ? 'text-green-600': 'text-red-600'">
                                {{ transaction.direction === 'credit' ? '+' : '-'}}{{ formatCents(transaction.amount_cents) }}
                            </span>
                        </article>
                    </div>
                </div>

                <aside class="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
                    <h3 class="mb-4 text-lg font-semibold text-gray-700">
                        Operações
                    </h3>

                    <div class="flex flex-col gap-3">
                        <button @click="openOperation('deposit')" class="w-full rounded-md bg-green-600 p-2 text-sm text-white hover:bg-green-700">
                            Depositar
                        </button>

                        <button @click="openOperation('withdrawal')" class="w-full rounded-md bg-amber-600 p-2 text-sm text-white hover:bg-amber-700">
                            Sacar
                        </button>

                        <button @click="openOperation('transfer')" class="w-full rounded-md bg-blue-600 p-2 text-sm text-white hover:bg-blue-700">
                            Transferir
                        </button>
                    </div>
                </aside>
            </section>
        </div>
    </AuthenticatedLayout>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { getClientHome, type Account, type Transaction, type TransactionOperation } from '../../services/clientService'
import AuthenticatedLayout from '../../components/layout/AuthenticatedLayout.vue'
import BaseAlert from '../../components/ui/BaseAlert.vue'

interface User {
    id: number
    name: string
    email: string
    role: string
    is_client: boolean
}

const router = useRouter()
const user = ref<User | null>(null)
const account = ref<Account | null>(null)
const transactions = ref<Transaction[]>([])
const loading = ref(true)
const errorMessage = ref('')

const accountStatusLabel = computed(() => {
    const labels = {
        active: 'Ativa',
        blocked: 'Bloqueada',
        closed: 'Encerrada',
    }

    return account.value ? labels[account.value.status] : ''
})

onMounted(async () => {
    loadStoredUser()

    if (user.value?.is_client) {
        await loadDashboard()
    } else {
        loading.value = false
    }
})

function loadStoredUser() {
    const storedUser = localStorage.getItem('user')

    if (!storedUser) {
        return
    }

    try {
        user.value = JSON.parse(storedUser)
    } catch {
        localStorage.removeItem('user')
    }
}

async function loadDashboard() {
    try {
        loading.value = true
        errorMessage.value = ''

        const response = await getClientHome()

        account.value = response.account
        transactions.value = response.transactions
    } catch (error) {
        errorMessage.value = error instanceof Error ? error.message : 'Erro inesperado ao carregar a conta.'
    } finally {
        loading.value = false
    }
}

function transactionLabel(transaction: Transaction,): string {
    if (transaction.operation === 'deposit') {
        return 'Depósito'
    }

    if (transaction.operation === 'withdrawal') {
        return 'Saque'
    }

    return transaction.direction === 'credit' ? 'Transferência recebida': 'Transferência enviada'
}

function formatCents(cents: number): string {
    const absoluteCents = Math.abs(cents)
    const integerPart = Math.floor(absoluteCents / 100,)
    const decimalPart = String(absoluteCents % 100,).padStart(2, '0')
    const sign = cents < 0 ? '-' : ''

    return `${sign}R$ ${integerPart.toLocaleString('pt-BR')},${decimalPart}`
}

function formatDate(date: string): string {
    return new Date(date).toLocaleString(
        'pt-BR',
        {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        },
    )
}

function shortReference(reference: string): string {
    return `${reference.slice(0, 8)}...`
}

function openOperation(operation: TransactionOperation) {
    router.push({
        name: 'client.transaction',
        query: {
          operation,
        },
    })
}

function createAccount() {
    router.push({
      name: 'client.account',
    })
}
</script>