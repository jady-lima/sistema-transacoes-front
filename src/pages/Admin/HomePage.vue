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
      <section class="grid grid-cols-1 gap-6">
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
        </div>
      </section>

      <section class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div class="lg:col-span-2 bg-white rounded-lg shadow-sm p-5 border border-slate-200">
            <div class="flex justify-between items-center mb-4">
                <h3 class="text-lg font-semibold text-gray-700">
                    Usuários cadastrados
                </h3>
            </div>

            <div v-if="accounts.length === 0" class="text-sm text-gray-500">
                Nenhuma usuário encontrado.
            </div>

            <div v-else class="flex flex-col gap-3">
                <div
                    v-for="account in accounts"
                    :key="account.id"
                    class="flex items-center border-b pb-3"
                >
                    <div class="flex flex-row justify-between w-full"> 
                        <div class="flex flex-col gap-3">
                            <p class="text-sm font-medium text-gray-700">
                                {{ account.number }}
                            </p>

                            <p class="text-xs text-gray-500">
                                {{ account.agency }}
                            </p>
                        </div>

                        <div class="flex flex-col gap-3">
                            <p class="text-sm font-medium text-gray-700">
                                {{ account.client.user.name }}
                            </p>

                            <p class="text-xs text-gray-500">
                                {{ account.client.user.email }}
                            </p>
                        </div>
                    </div>
                </div>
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
import { getAdminHome } from '../../services/adminService'

interface User {
    id: number
    name: string
    email: string
    role: string
    is_client: boolean
}

const accounts = ref([])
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
        const response = await getAdminHome()

        console.log(response)
        accounts.value = response.accounts

    } catch (error) {
        if (error instanceof Error) {
            console.log(error.message)
        } else {
            console.log('Erro inesperado ao buscar dados do admin.')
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
</script>