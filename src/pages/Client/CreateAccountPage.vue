<template>
    <AuthenticatedLayout>
        <section class="mx-auto w-full max-w-md">
            <div class="w-full max-w-md bg-white rounded-lg shadow-sm border border-slate-200 p-6">
                <h3 class="text-lg flex justify-center items-center font-semibold text-gray-700 mb-4">
                    Nova conta
                </h3>

                <form class="flex flex-col gap-4" @submit.prevent="addAccount">
                    <div class="flex flex-col gap-1">
                        <label class="text-sm font-medium text-gray-700">
                            Telefone
                        </label>

                        <input
                            v-model="phone"
                            type="text"
                            inputmode="numeric"
                            pattern="[0-9]{9,11}"
                            minlength="9"
                            maxlength="11"
                            required
                            placeholder="Digite o telefone"
                            class="border border-slate-300 px-3 py-2 rounded-md text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                        >
                    </div>

                    <div class="flex flex-col gap-1">
                        <label class="text-sm font-medium text-gray-700">
                            CPF
                        </label>

                        <input
                            v-model="cpf"
                            type="text"
                            inputmode="numeric"
                            pattern="[0-9]{11}"
                            minlength="11"
                            maxlength="11"
                            required
                            placeholder="Digite o CPF"
                            class="border border-slate-300 px-3 py-2 rounded-md text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                        >
                    </div>

                    <BaseAlert v-if="errorMessage" variant="error" >
                        {{ errorMessage }}
                    </BaseAlert>

                    <button type="submit" :disabled="loading" class="w-full bg-blue-600 text-white text-sm font-medium rounded-md p-2.5 hover:bg-blue-700 transition-colors disabled:opacity-50">
                        {{ loading ? 'Carregando...' : 'Criar conta' }}
                    </button>

                    <button @click="goBack" type="button" class="text-sm font-medium text-gray-600 hover:text-gray-900" > 
                        Voltar 
                    </button>
                </form>
            </div>
        </section>
    </AuthenticatedLayout>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import AuthenticatedLayout from '../../components/layout/AuthenticatedLayout.vue'
import { addNewAccount } from '../../services/clientService'
import BaseAlert from '../../components/ui/BaseAlert.vue'


interface User {
    id: number
    name: string
    email: string
    role: string
    is_client: boolean
}

const user = ref<User | null>(null)
const router = useRouter()

const phone = ref('')
const cpf = ref('')
const loading = ref(false)
const errorMessage = ref('')

onMounted(() => {
    const userStorage = localStorage.getItem('user')

    if (userStorage) {
        user.value = JSON.parse(userStorage)
    }
})

async function addAccount() {
    try {
        loading.value = true
        errorMessage.value = ''

        await addNewAccount({
            phone: phone.value,
            cpf: cpf.value
        })

        const userStorage = localStorage.getItem('user')
        if (!userStorage) {
            throw new Error('Os dados do usuário não foram encontrados. Entre novamente.')
        }

        const parsedUser = JSON.parse(userStorage) as User
        const updatedUser: User = {
            ...parsedUser,
            is_client: true,
        }

        localStorage.setItem('user', JSON.stringify(updatedUser))

        router.push('/cliente/home')

    } catch (error) {
        if (error instanceof Error) {
            errorMessage.value = error.message
        } else {
            errorMessage.value = 'Erro inesperado ao criar conta.'
        }
    } finally {
        loading.value = false
    }
}

function goBack() {
    router.back()
}
</script>