<script setup lang="ts">
import { ISelect } from '@ispa-tech/element-vue'
import { onBeforeUnmount, ref } from 'vue'
import { searchCoaches, type Coach } from '../api'

/** `current` is the coach that is chosen at the start, so that the name shows before anything was searched. */
const props = defineProps<{ current: Coach | null }>()
const model = defineModel<number | null>({ required: true })

// The coaches and the text they answer change together. `options-for` keeps a result of an older search from being chosen.
const answer = ref<{ search: string; coaches: Coach[] }>({ search: '', coaches: props.current ? [props.current] : [] })
const loading = ref(false)
const failed = ref(false)
let controller: AbortController | undefined

async function search(text: string) {
  controller?.abort()
  const { signal } = (controller = new AbortController())
  loading.value = true
  failed.value = false
  let coaches: Coach[] = []
  try {
    coaches = await searchCoaches(text, signal)
  } catch {
    if (!signal.aborted) failed.value = true
  }
  // A newer search has started: this answer comes too late.
  if (signal.aborted) return
  answer.value = { search: text, coaches }
  loading.value = false
}

onBeforeUnmount(() => controller?.abort())
</script>

<template>
  <ISelect
    :model-value="model"
    show-search
    allow-clear
    placeholder="No coach"
    :filter-option="false"
    :options="answer.coaches"
    :field-names="{ value: 'id', label: 'name' }"
    :options-for="answer.search"
    :loading="loading"
    :not-found-content="loading ? 'Searching…' : failed ? 'The coaches did not load. Type to try again.' : 'No coach found.'"
    @update:model-value="model = typeof $event === 'number' ? $event : null"
    @search="search"
    @dropdown-visible-change="(open: boolean) => open && search('')"
  />
</template>
