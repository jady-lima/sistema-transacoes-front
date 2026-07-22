<template>
    <div :class="['rounded-lg border p-4 text-sm', variantClasses]" :role="accessibilityRole">
        <div class="flex items-start justify-between gap-3">
            <div class="min-w-0 flex-1">
                <p v-if="title" class="font-semibold">
                    {{ title }}
                </p>

                <div :class="{ 'mt-1': title }">
                    <slot />
                </div>
            </div>

            <button @click="emit('close')" v-if="dismissible" type="button" class="shrink-0 rounded px-1 text-lg leading-none opacity-70 transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-current" aria-label="Fechar alerta">
                &times;
            </button>
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

export type AlertVariant = 'error' | 'success' | 'warning' | 'info'

const props = withDefaults(
    defineProps<{
        variant?: AlertVariant
        title?: string
        dismissible?: boolean
    }>(),
    {
        variant: 'info',
        title: undefined,
        dismissible: false,
    },
)

const emit = defineEmits<{
    close: []
}>()

const variantClasses = computed(() => {
    const classes: Record<AlertVariant, string> = {
        error: 'border-red-200 bg-red-50 text-red-700',
        success: 'border-green-200 bg-green-50 text-green-700',
        warning: 'border-amber-200 bg-amber-50 text-amber-700',
        info: 'border-blue-200 bg-blue-50 text-blue-700',
    }

    return classes[props.variant]
})

const accessibilityRole = computed(() => {
    return props.variant === 'error' ? 'alert' : 'status'
})
</script>