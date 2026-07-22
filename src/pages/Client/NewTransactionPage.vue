<template>
    <AuthenticatedLayout>
        <section class="w-full max-w-md">
            <form @submit.prevent="submitTransaction" class="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
                <h1 class="mb-2 text-center text-xl font-semibold text-gray-700">
                    Nova operação
                </h1>

                <p class="mb-6 text-center text-sm text-gray-500">
                    {{ operationDescription }}
                </p>

                <div class="flex flex-col gap-5">
                    <div class="flex flex-col gap-1">
                        <label for="operation" class="text-sm font-medium text-gray-700">
                            Operação
                        </label>

                        <select id="operation" v-model="operation" class="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500">
                            <option value="deposit"> Depósito </option>
                            <option value="withdrawal"> Saque </option>
                            <option value="transfer"> Transferência</option>
                        </select>
                    </div>

                    <template v-if="operation === 'transfer'">
                        <div class="flex flex-col gap-1">
                            <label for="destination-account" class="text-sm font-medium text-gray-700">
                                Conta de destino
                            </label>

                            <input
                                id="destination-account"
                                v-model.trim="destinationAccountNumber"
                                type="text"
                                autocomplete="off"
                                placeholder="Digite o número da conta"
                                class="rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                            >
                        </div>

                        <div class="flex flex-col gap-1">
                            <label for="destination-agency" class="text-sm font-medium text-gray-700">
                                Agência de destino
                            </label>

                            <input
                                id="destination-agency"
                                v-model.trim="destinationAgency"
                                type="text"
                                autocomplete="off"
                                placeholder="Ex.: 0001"
                                class="rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                            >
                        </div>
                    </template>

                    <div class="flex flex-col gap-1">
                        <label for="amount" class="text-sm font-medium text-gray-700">
                            Valor
                        </label>

                        <input
                            id="amount"
                            v-model.trim="amount"
                            type="text"
                            inputmode="decimal"
                            autocomplete="off"
                            placeholder="Ex.: 100,00"
                            class="rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                        >

                        <span class="text-xs text-gray-500">
                            Informe um valor maior que zero, com até duas casas decimais.
                        </span>
                    </div>

                    <BaseAlert v-if="errorMessage" variant="error">
                        {{ errorMessage }}
                    </BaseAlert>

                    <button type="submit" :disabled="loading" class="w-full rounded-md bg-blue-600 p-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50">
                        {{ loading ? 'Processando...' : submitLabel }}
                    </button>

                    <button @click="goBack" type="button" class="text-sm font-medium text-gray-600 hover:text-gray-900">
                        Voltar
                    </button>
                </div>
            </form>
        </section>
    </AuthenticatedLayout> 
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter} from 'vue-router'
import AuthenticatedLayout from '../../components/layout/AuthenticatedLayout.vue'
import BaseAlert from '../../components/ui/BaseAlert.vue'
import { createDeposit, createTransfer, createWithdrawal, type TransactionOperation } from '../../services/clientService'

const route = useRoute()
const router = useRouter()

const allowedOperations: TransactionOperation[] = ['deposit', 'withdrawal', 'transfer']
const requestedOperation = Array.isArray(route.query.operation) ? route.query.operation[0]: route.query.operation
const initialOperation = allowedOperations.includes(requestedOperation as TransactionOperation) ? requestedOperation as TransactionOperation: 'transfer'
const operation = ref<TransactionOperation>(initialOperation)

const amount = ref('')
const destinationAccountNumber = ref('')
const destinationAgency = ref('')

const loading = ref(false)
const errorMessage = ref('')

const submitLabel = computed(() => {
    const labels: Record<TransactionOperation, string> = {
        deposit: 'Realizar depósito',
        withdrawal: 'Realizar saque',
        transfer: 'Realizar transferência',
    }

    return labels[operation.value]
})

const operationDescription = computed(() => {
    const descriptions: Record<TransactionOperation, string> = {
        deposit: 'Adicione saldo à sua conta.',
        withdrawal: 'Retire um valor disponível da sua conta.',
        transfer: 'Envie saldo para outra conta existente.',
    }

    return descriptions[operation.value]
})

function normalizeAmount(value: string): string {
    return value.trim().replace(/\s/g, '').replace(',', '.')
}

function isPositiveMoney(value: string): boolean {
    const moneyPattern = /^\d{1,12}(?:\.\d{1,2})?$/

    if (!moneyPattern.test(value)) {
        return false
    }

    const [integerPart, decimalPart = ''] =value.split('.')
    const integerIsZero = /^0+$/.test(integerPart)
    const decimalIsZero = /^0*$/.test(decimalPart)

    return !(integerIsZero && decimalIsZero)
}

async function submitTransaction() {
    errorMessage.value = ''

    const normalizedAmount = normalizeAmount(amount.value,)

    if (!isPositiveMoney(normalizedAmount)) {
        errorMessage.value = 'Informe um valor válido e maior que zero.'
        return
    }

    if (operation.value === 'transfer' && (!destinationAccountNumber.value || !destinationAgency.value)) {
        errorMessage.value = 'Informe a conta e a agência de destino.'
        return
    }

    try {
        loading.value = true

        if (operation.value === 'deposit') {
            await createDeposit({amount: normalizedAmount})
        }

        if (operation.value === 'withdrawal') {
            await createWithdrawal({amount: normalizedAmount})
        }

        if (operation.value === 'transfer') {
            await createTransfer({
                destination_account_number: destinationAccountNumber.value,
                destination_agency:destinationAgency.value,
                amount: normalizedAmount,
            })
        }

        await router.push({name: 'client.home'})
    } catch (error) {
        errorMessage.value = error instanceof Error ? error.message: 'Erro inesperado ao realizar a operação.'
    } finally {
        loading.value = false
    }
}

function goBack() {
    router.back()
}
</script>