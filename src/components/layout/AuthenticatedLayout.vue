<template>
    <div class="min-h-screen bg-slate-100">
        <AppHeader :loading="loggingOut" @logout="handleLogout"/>

        <main class="p-6">
            <slot />
        </main>
    </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { logout } from '../../services/authService'
import AppHeader from './AppHeader.vue'

const router = useRouter()
const loggingOut = ref(false)

async function handleLogout() {
    if (loggingOut.value) {
        return
    }

    try {
        loggingOut.value = true

        await logout()
    } catch (error) {
        console.error('Não foi possível encerrar a sessão no servidor:', error)
    } finally {
        localStorage.removeItem('token')
        localStorage.removeItem('user')

        await router.replace('/')
    }
}
</script>