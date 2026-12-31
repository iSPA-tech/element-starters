<script setup lang="ts">
import { IButton, IConfirm, IDrawer, IToast } from '@ispa-tech/element-vue'
import { ref } from 'vue'
import AppIcon from './components/AppIcon.vue'
import MainMenu from './components/MainMenu.vue'

const menuOpen = ref(false)
</script>

<template>
  <div class="min-h-dvh md:grid md:grid-cols-[15rem_minmax(0,1fr)]">
    <!-- The menu stands beside the page on a wide screen and opens from the left on a phone. -->
    <aside class="sticky top-0 flex h-dvh flex-col gap-6 border-r border-border bg-surface p-4 max-md:hidden">
      <p class="px-3 pt-2 font-semibold">Riverside Cycling Club</p>
      <MainMenu />
    </aside>
    <div class="min-w-0">
      <header class="flex items-center gap-2 border-b border-border bg-surface px-4 py-2 md:hidden">
        <IButton variant="text" aria-label="Open the menu" @click="menuOpen = true">
          <template #icon><AppIcon name="menu" /></template>
        </IButton>
        <p class="font-semibold">Riverside Cycling Club</p>
      </header>
      <main class="mx-auto max-w-5xl px-4 py-6 md:px-8">
        <RouterView />
      </main>
    </div>
  </div>

  <IDrawer v-model="menuOpen" placement="left" :width="280" title="Riverside Cycling Club">
    <div class="flex h-full flex-col"><MainMenu @navigate="menuOpen = false" /></div>
  </IDrawer>
  <!-- The hosts of `message` and `confirm`. Without them nothing is shown. -->
  <IToast />
  <IConfirm />
</template>
