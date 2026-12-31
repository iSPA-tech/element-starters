<script setup lang="ts">
import { confirm, IAlert, IButton, IEmpty, IInput, IPagination, ISelect, ITable, ITag, message, type TableColumn } from '@ispa-tech/element-vue'
import { computed, onBeforeUnmount, ref, shallowRef, watch } from 'vue'
import { useRouter } from 'vue-router'
import { deleteMember, GROUPS, listMembers, PAGE_SIZE, type Member, type MemberPage, type MemberQuery } from '../api'
import MemberDialog from '../components/MemberDialog.vue'
import { membersAddress } from '../router'

/** Search, filter, order and page live in the address: Back, a reload and a shared link all work. See src/router.ts. */
const props = defineProps<{ query: MemberQuery }>()
const router = useRouter()

const columns: TableColumn[] = [
  { title: 'Name', key: 'name' },
  { title: 'Group', key: 'group', width: 120 },
  { title: 'Coach', key: 'coach', width: 160 },
  { title: 'Actions', key: 'actions', width: 170, align: 'right' },
]
const groups = [{ value: '', label: 'All groups' }, ...GROUPS.map((group) => ({ value: group, label: group }))]
const orders = [
  { value: '', label: 'Newest first' },
  { value: 'name', label: 'Name A to Z' },
  { value: '-name', label: 'Name Z to A' },
]

// ---- The list ----

const result = shallowRef<MemberPage>()
const loading = ref(false)
const failed = ref(false)
/** The search box; it counts when it is sent. */
const typed = ref('')
const pages = computed(() => Math.max(1, Math.ceil((result.value?.total ?? 0) / PAGE_SIZE)))
const narrowed = computed(() => Boolean(props.query.search || props.query.group))
let controller: AbortController | undefined

async function load() {
  // Only the newest request counts. An answer to an older one is dropped.
  controller?.abort()
  const { signal } = (controller = new AbortController())
  loading.value = true
  try {
    const answer = await listMembers(props.query, signal)
    if (signal.aborted) return
    result.value = answer
    failed.value = false
    // The last row of the last page was deleted, or the address names a page that is gone.
    if (props.query.page > pages.value) await router.replace(membersAddress({ ...props.query, page: pages.value }))
  } catch {
    if (!signal.aborted) failed.value = true
  } finally {
    if (!signal.aborted) loading.value = false
  }
}

/** Asks for another part of the list. A new search, filter or order starts on page 1. */
async function show(change: Partial<MemberQuery>) {
  const failure = await router.push(membersAddress({ ...props.query, page: 1, ...change }))
  // The address was the same, so nothing else asks again.
  if (failure) void load()
}

watch(
  () => props.query,
  (query) => {
    typed.value = query.search
    void load()
  },
  { immediate: true },
)
onBeforeUnmount(() => controller?.abort())

// ---- Add, edit and delete ----

const dialogOpen = ref(false)
const editing = shallowRef<Member | null>(null)

function openDialog(member: Member | null) {
  editing.value = member
  dialogOpen.value = true
}

function saved(member: Member) {
  dialogOpen.value = false
  message.success(`${editing.value ? 'Saved' : 'Added'} ${member.name}.`)
  // A new member is first in the full list.
  if (editing.value) void load()
  else void show({ search: '', group: '', sort: '' })
}

function remove(member: Member) {
  let deleted = false
  confirm({
    title: `Delete ${member.name}?`,
    content: 'This cannot be undone.',
    okText: 'Delete',
    okType: 'danger',
    // While the promise runs, Delete is busy. When it rejects, the question stays open.
    onOk: async () => {
      try {
        await deleteMember(member.id)
      } catch (error) {
        message.error(`${member.name} was not deleted.`)
        throw error
      }
      message.success(`Deleted ${member.name}.`)
      deleted = true
      void load()
    },
    // The pressed button leaves with its row, so the focus goes to the heading. After Cancel it goes back to the button.
    afterClose: () => deleted && document.getElementById('page-title')?.focus(),
  })
}
</script>

<template>
  <div class="flex flex-wrap items-center justify-between gap-3">
    <h1 id="page-title" tabindex="-1" class="text-2xl font-semibold">Members</h1>
    <IButton variant="primary" @click="openDialog(null)">Add member</IButton>
  </div>

  <div class="mt-6 flex flex-wrap gap-2">
    <form role="search" class="flex min-w-0 flex-1 basis-72 gap-2" @submit.prevent="show({ search: typed.trim() })">
      <IInput v-model="typed" class="min-w-0 flex-1" aria-label="Search members" placeholder="Name or email" />
      <IButton native-type="submit">Search</IButton>
    </form>
    <div class="flex gap-2 max-sm:w-full">
      <ISelect class="w-36 max-sm:flex-1" aria-label="Group" :options="groups" :model-value="query.group" @update:model-value="show({ group: String($event) })" />
      <ISelect class="w-36 max-sm:flex-1" aria-label="Order" :options="orders" :model-value="query.sort" @update:model-value="show({ sort: String($event) })" />
    </div>
  </div>

  <IAlert v-if="failed" variant="danger" message="The members did not load." class="mt-4">
    <template #action><IButton :loading="loading" @click="load">Retry</IButton></template>
  </IAlert>

  <template v-else>
    <p role="status" class="mt-4 text-sm text-ink-muted">
      {{ loading || !result ? 'Loading members…' : `${result.total} ${result.total === 1 ? 'member' : 'members'}${pages > 1 ? `, page ${query.page} of ${pages}` : ''}` }}
    </p>

    <!-- The first load: grey rows, together as high as a full page of members, so that nothing jumps. Later loads keep the old rows. -->
    <div v-if="!result" aria-hidden="true" class="mt-2 flex h-[1220px] flex-col rounded-lg border border-border bg-surface md:h-[583px]">
      <div v-for="row in PAGE_SIZE" :key="row" class="flex flex-1 items-center border-b border-border px-4 last:border-b-0">
        <span class="h-3 w-1/3 rounded bg-surface-hover" />
      </div>
    </div>

    <div v-else-if="!result.rows.length" class="mt-2 rounded-lg border border-border bg-surface py-10">
      <IEmpty v-if="narrowed" title="No match" description="No member fits this search and group.">
        <template #action><IButton @click="show({ search: '', group: '' })">Show all members</IButton></template>
      </IEmpty>
      <IEmpty v-else title="No members yet" description="Add the first member.">
        <template #action><IButton variant="primary" @click="openDialog(null)">Add member</IButton></template>
      </IEmpty>
    </div>

    <template v-else>
      <!-- A table on a wide screen, cards on a phone. `display: none` hides the other one from everybody. -->
      <ITable class="mt-2 max-md:hidden" :columns="columns" :data-source="result.rows" row-key="id" size="middle" :loading="loading" :pagination="false">
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'name'">
            <span class="block font-medium wrap-anywhere">{{ record.name }}</span>
            <span class="block text-sm text-ink-muted wrap-anywhere">{{ record.email }}</span>
          </template>
          <ITag v-else-if="column.key === 'group'">{{ record.group }}</ITag>
          <template v-else-if="column.key === 'coach'">{{ (record as Member).coach?.name ?? '–' }}</template>
          <span v-else class="inline-flex gap-1">
            <IButton variant="text" size="sm" :aria-label="`Edit ${record.name}`" @click="openDialog(record as Member)">Edit</IButton>
            <IButton variant="text" size="sm" danger :aria-label="`Delete ${record.name}`" @click="remove(record as Member)">Delete</IButton>
          </span>
        </template>
      </ITable>
      <ul role="list" class="mt-2 flex flex-col gap-3 md:hidden">
        <li v-for="member in result.rows" :key="member.id" class="rounded-lg border border-border bg-surface p-4">
          <div class="flex items-start justify-between gap-3">
            <p class="font-medium wrap-anywhere">{{ member.name }}</p>
            <ITag>{{ member.group }}</ITag>
          </div>
          <p class="text-sm text-ink-muted wrap-anywhere">{{ member.email }}</p>
          <p class="text-sm text-ink-muted">Coach: {{ member.coach?.name ?? 'none' }}</p>
          <div class="mt-3 flex gap-2">
            <IButton :aria-label="`Edit ${member.name}`" @click="openDialog(member)">Edit</IButton>
            <IButton variant="text" danger :aria-label="`Delete ${member.name}`" @click="remove(member)">Delete</IButton>
          </div>
        </li>
      </ul>
      <IPagination
        v-if="result.total > PAGE_SIZE"
        class="mt-4"
        :model-value="query.page"
        :page-size="PAGE_SIZE"
        :total="result.total"
        :show-size-changer="false"
        @change="(page: number) => show({ page })"
      />
    </template>
  </template>

  <MemberDialog :open="dialogOpen" :member="editing" @close="dialogOpen = false" @saved="saved" />
</template>
