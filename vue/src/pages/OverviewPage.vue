<script setup lang="ts">
import { IAlert, IButton } from '@ispa-tech/element-vue'
import { onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'
import { getSummary, GROUPS, type Summary } from '../api'
import { membersAddress } from '../router'

const summary = shallowRef<Summary>()
const loading = ref(false)
const failed = ref(false)
const leave = new AbortController()

const tiles = [
  { label: 'All members', group: '' },
  ...GROUPS.map((group) => ({ label: group, group })),
]
const count = (group: string) => (group ? summary.value?.groups.find(({ name }) => name === group)?.count : summary.value?.total)

async function load() {
  loading.value = true
  try {
    summary.value = await getSummary(leave.signal)
    failed.value = false
  } catch {
    failed.value = true
  } finally {
    loading.value = false
  }
}

onMounted(load)
onBeforeUnmount(() => leave.abort())

const files = [
  ['src/pages/OverviewPage.vue', 'This page.'],
  ['src/pages/MembersPage.vue', 'The list: search, filter, pages, edit and delete.'],
  ['src/components/MemberDialog.vue', 'The form, its rules and the answers of the server.'],
  ['src/api.ts', 'The invented data. Put your own API here.'],
]
</script>

<template>
  <h1 class="text-2xl font-semibold">Overview</h1>

  <IAlert v-if="failed" variant="danger" message="The numbers did not load." class="mt-6">
    <template #action><IButton :loading="loading" @click="load">Retry</IButton></template>
  </IAlert>
  <section v-else aria-label="Members in each group" class="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
    <RouterLink
      v-for="tile in tiles"
      :key="tile.label"
      :to="membersAddress({ search: '', group: tile.group, sort: '', page: 1 })"
      class="rounded-lg border border-border bg-surface p-4 hover:border-border-strong hover:bg-surface-hover"
    >
      <span class="block text-sm text-ink-muted">{{ tile.label }}</span>
      <span class="mt-1 block text-2xl font-semibold tabular-nums">{{ count(tile.group) ?? '…' }}</span>
    </RouterLink>
  </section>

  <section class="mt-6 rounded-lg border border-border bg-surface p-4 md:p-6">
    <h2 class="font-semibold">Where to start</h2>
    <dl class="mt-3 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-[auto_1fr] sm:gap-y-2">
      <template v-for="[file, text] in files" :key="file">
        <dt class="font-mono wrap-anywhere">{{ file }}</dt>
        <dd class="text-ink-muted max-sm:mb-2">{{ text }}</dd>
      </template>
    </dl>
  </section>

  <IAlert variant="warning" class="mt-6" message="This starter has no login and no access control. Add both before you put it online." />
</template>
