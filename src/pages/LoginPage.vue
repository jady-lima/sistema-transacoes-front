<template>
    <form 
        @submit.prevent="handleLogin"
        class="flex flex-col h-screen justify-center items-center m-2 p-2 gap-4"
    >
        <h3 class="text-xl font-semibold">Acesso a conta</h3>

        <div class="flex flex-col w-full max-w-xs">
            <label>E-mail:</label>
            <input 
                v-model="email" 
                type="email" 
                class="border-2 border-slate-500 px-2 py-1 rounded"
            >
        </div>

        <div class="flex flex-col w-full max-w-xs">
            <label>Senha:</label>
            <input 
                type="password" 
                v-model="password" 
                class="border-2 border-slate-500 px-2 py-1 rounded"
            >
        </div>

        <BaseAlert v-if="errorMessage" variant="error">
            {{ errorMessage }}
        </BaseAlert>

        <div class="flex flex-row justify-between w-full max-w-xs items-center">
            <a 
                @click="criarConta"    
                class="text-sm text-blue-600 hover:underline cursor-pointer"
            >
                Criar conta
            </a>

            <button 
                type="submit" 
                class="bg-blue-600 p-2 rounded-md text-sm text-white"
                :disabled="loading"
            >
                <FontAwesomeIcon :icon="faArrowRightToBracket"/>
                {{ loading ? 'Entrando...' : 'Login' }}
            </button>
        </div>
    </form>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { hashPassword, login } from '../services/authService'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import BaseAlert from '../components/ui/BaseAlert.vue'
import { faArrowRightToBracket } from '@fortawesome/free-solid-svg-icons'

const router = useRouter()

const email = ref('')
const password = ref('')
const loading = ref(false)
const errorMessage = ref('')

async function handleLogin() {
    try {
        loading.value = true
        errorMessage.value = ''

        const encryptedPassword = await hashPassword(password.value)

        const response = await login({
            email: email.value,
            password: encryptedPassword
        })

        if (response.access_token) {
            localStorage.setItem('token', response.access_token)
        }

        if (response.user) {
            localStorage.setItem('user', JSON.stringify(response.user))
        }

        if (response.user.role === 'cliente') {
            await router.push('/cliente/home')
            return
        } else if (response.user.role === 'admin') {
            await router.push('/admin/home')
            return
        } 

    } catch (error) {
        if (error instanceof Error) {
            errorMessage.value = error.message
        } else {
            errorMessage.value = 'Erro inesperado ao fazer login'
        }
    } finally {
        loading.value = false
    }
}

function criarConta() {
    router.push('/register')
}
</script>