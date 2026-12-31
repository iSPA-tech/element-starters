<script setup lang="ts">
const shapes = {
  menu: 'M4 7h16M4 12h16M4 17h16',
  overview: 'M4 4h7v7H4zM13 4h7v4h-7zM13 11h7v9h-7zM4 14h7v6H4z',
  members: 'M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6M2 19c0-3 2.5-5 6-5s6 2 6 5M16 11a2.5 2.5 0 1 0 0-5M17 14c3 0 5 2 5 5',
}
defineProps<{ name: keyof typeof shapes }>()
</script>

<template>
  <svg viewBox="0 0 24 24" class="size-5 shrink-0" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path :d="shapes[name]" />
  </svg>
</template>
