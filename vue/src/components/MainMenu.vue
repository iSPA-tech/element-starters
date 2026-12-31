<script setup lang="ts">
import { IThemeSwitch } from '@ispa-tech/element-vue'
import AppIcon from './AppIcon.vue'

defineEmits<{ navigate: [] }>()

// A new page: add it here and in src/router.ts.
const pages = [
  { to: '/', label: 'Overview', icon: 'overview' },
  { to: '/members', label: 'Members', icon: 'members' },
] as const
</script>

<template>
  <div class="flex flex-1 flex-col justify-between gap-6">
    <nav aria-label="Main" class="flex flex-col gap-1">
      <RouterLink
        v-for="page in pages"
        :key="page.to"
        :to="page.to"
        class="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-ink-muted hover:bg-surface-hover hover:text-ink aria-[current=page]:bg-primary-soft aria-[current=page]:font-semibold aria-[current=page]:text-primary-ink"
        @click="$emit('navigate')"
      >
        <AppIcon :name="page.icon" />
        {{ page.label }}
      </RouterLink>
    </nav>
    <div><IThemeSwitch /></div>
  </div>
</template>
