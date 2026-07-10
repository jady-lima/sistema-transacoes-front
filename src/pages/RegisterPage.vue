<template>
    <form 
        @submit.prevent="handleRegister"
        class="flex flex-col h-screen justify-center items-center m-2 p-2 gap-4"
    >
        <h3 class="text-xl font-semibold">Criar conta</h3>

        <div class="flex flex-col w-full max-w-xs">
            <label>Nome:</label>
            <input 
                v-model="name" 
                type="text" 
                class="border-2 border-slate-500 px-2 py-1 rounded"
            >
        </div>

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
                minlength="8"
                class="border-2 border-slate-500 px-2 py-1 rounded"
            >
        </div>

        <div class="flex flex-col w-full max-w-xs">
            <label for="password-confirm">Confirmação de senha:</label>
            <input
                id="password-confirm"
                v-model="passwordconfirm"
                type="password"
                class="border-2 px-2 py-1 rounded"
                :class="passwordMismatch? 'border-red-500': 'border-slate-500'"
            >

            <span v-if="passwordMismatch" class="mt-1 text-sm text-red-600">
                As senhas não coincidem.
            </span>
        </div>

        <p v-if="errorMessage" class="text-sm text-red-600 w-full max-w-xs">
            {{ errorMessage }}
        </p>

        <div class="flex flex-row justify-between w-full max-w-xs items-center">
            <a 
                @click="login"
                class="text-sm text-blue-600 hover:underline cursor-pointer"
            >
                Login
            </a>

            <button 
                type="submit" 
                class="bg-blue-600 p-2 rounded-md text-sm text-white"
                :disabled="loading || passwordMismatch"
            >
                <FontAwesomeIcon :icon="faArrowRightToBracket"/>
                {{ loading ? 'Carregando...' : 'Criar conta' }}
            </button>
        </div>
    </form>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { hashPassword, register } from '../services/authService'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import { faArrowRightToBracket } from '@fortawesome/free-solid-svg-icons'
import { toast } from 'vue3-toastify'

const router = useRouter()

const name = ref('')
const email = ref('')
const password = ref('')
const passwordconfirm = ref('')
const loading = ref(false)
const errorMessage = ref('')

const passwordMismatch = computed(() => {
    return (
        passwordconfirm.value.length > 0 &&
        password.value !== passwordconfirm.value
    )
})

async function handleRegister() {
    try {
        loading.value = true
        errorMessage.value = ''

        if (!password.value || !passwordconfirm.value) {
            throw new Error('Preencha a senha e a confirmação de senha.')
        }

        if (password.value !== passwordconfirm.value) {
            throw new Error('As senhas não coincidem.')
        }

        const encryptedPassword = await hashPassword(password.value)

        await register({
            name: name.value,
            email: email.value,
            password: encryptedPassword,
            role: 'cliente'
        })

        toast.success('Usuário criado com sucesso!')

        router.push('/')

    } catch (error) {
        if (error instanceof Error) {
            errorMessage.value = error.message
            toast.error(error.message)
        } else {
            errorMessage.value = 'Erro inesperado ao criar usuário.'
            toast.error('Erro inesperado ao criar usuário.')
        }
    } finally {
        loading.value = false
    }
}

function login() {
    router.push('/')
}
</script>