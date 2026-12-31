<script setup lang="ts">
import { IConfirm, IThemeSwitch, IToast } from '@ispa-tech/element-vue'
import { computed, onBeforeUnmount, ref } from 'vue'
import AboutPage from './pages/AboutPage.vue'
import MembersPage from './pages/MembersPage.vue'

// Two pages need no router. Add vue-router when you add addresses with parameters.
const pages = [
  { hash: '#/members', label: 'Members', component: MembersPage },
  { hash: '#/about', label: 'About', component: AboutPage },
]
const hash = ref(location.hash)
const onHash = () => (hash.value = location.hash)
window.addEventListener('hashchange', onHash)
onBeforeUnmount(() => window.removeEventListener('hashchange', onHash))
const current = computed(() => pages.find((page) => page.hash === hash.value) ?? pages[0]!)
</script>

<template>
  <header class="border-b border-border bg-surface">
    <div class="mx-auto flex max-w-4xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
      <p class="font-semibold">Riverside Cycling Club</p>
      <nav aria-label="Main" class="order-last flex w-full gap-1 sm:order-none sm:w-auto">
        <a
          v-for="page in pages"
          :key="page.hash"
          :href="page.hash"
          :aria-current="page === current ? 'page' : undefined"
          class="rounded-md px-3 py-2 text-sm text-ink-muted hover:bg-surface-hover aria-[current=page]:bg-surface-hover aria-[current=page]:font-semibold aria-[current=page]:text-ink"
        >
          {{ page.label }}
        </a>
      </nav>
      <div class="ml-auto"><IThemeSwitch variant="toggle" /></div>
    </div>
  </header>
  <main class="mx-auto max-w-4xl px-4 py-6">
    <component :is="current.component" />
  </main>
  <IToast />
  <IConfirm />
</template>
