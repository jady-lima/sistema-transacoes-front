<template>
    <header class="flex items-center justify-between border-b-2 border-slate-200 bg-white px-6 py-5">
        <h1 class="text-2xl font-semibold text-gray-600">
            LevaEu
        </h1>

        <button @click="emit('logout')" type="button" :disabled="loading" class="text-sm font-medium text-red-600 transition-colors hover:text-red-800 disabled:cursor-not-allowed disabled:opacity-50">
            {{ loading ? 'Saindo...' : 'Sair' }}
        </button>
    </header>
</template>

<script setup lang="ts">
withDefaults(
    defineProps<{
        loading?: boolean
    }>(),
    {
        loading: false,
    },
)

const emit = defineEmits<{
    logout: []
}>()
</script>