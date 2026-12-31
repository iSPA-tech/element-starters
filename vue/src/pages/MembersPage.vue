<script setup lang="ts">
import { confirm, IAlert, IButton, IEmpty, IInput, IPagination, ITable, message, type TableColumn } from '@ispa-tech/element-vue'
import { computed, onBeforeUnmount, onMounted, reactive, ref, shallowRef } from 'vue'
import { deleteMember, listMembers, PAGE_SIZE, type Member } from '../api'
import MemberDialog from '../components/MemberDialog.vue'

const columns: TableColumn[] = [
  { title: 'Name', dataIndex: 'name' },
  { title: 'Email', dataIndex: 'email' },
  { title: 'Group', dataIndex: 'group' },
  { title: 'Actions', key: 'actions', align: 'right' },
]

/** What was asked for. The search box holds `typed` until it is sent. */
const query = reactive({ search: '', page: 1 })
const typed = ref('')
const rows = shallowRef<Member[]>([])
const total = ref(0)
const loading = ref(true)
const failed = ref(false)
const loaded = ref(false)
const pages = computed(() => Math.max(1, Math.ceil(total.value / PAGE_SIZE)))

const dialogOpen = ref(false)
const editing = shallowRef<Member | null>(null)
const heading = ref<HTMLElement>()

let request = 0
let controller: AbortController | undefined

/** Only the answer to the newest request is shown; an older one that arrives late is dropped. */
async function load() {
  const mine = ++request
  controller?.abort()
  controller = new AbortController()
  loading.value = true
  failed.value = false
  try {
    const answer = await listMembers({ ...query }, controller.signal)
    if (mine !== request) return
    total.value = answer.total
    // Rows were removed and this page is gone.
    if (query.page > pages.value) {
      query.page = pages.value
      return load()
    }
    rows.value = answer.rows
    loaded.value = true
  } catch {
    if (mine === request) failed.value = true
  } finally {
    if (mine === request) loading.value = false
  }
}

function search(text: string) {
  typed.value = text
  query.search = text
  query.page = 1
  void load()
}

function goTo(page: number) {
  query.page = page
  void load()
}

function openDialog(member: Member | null) {
  editing.value = member
  dialogOpen.value = true
}

function saved(member: Member) {
  dialogOpen.value = false
  message.success(`${editing.value ? 'Saved' : 'Added'} ${member.name}.`)
  // A new member is first in the list: show page 1 without a search.
  if (!editing.value) search('')
  else void load()
}

function remove(member: Member) {
  confirm({
    title: `Delete ${member.name}?`,
    content: 'This cannot be undone.',
    okText: 'Delete',
    okType: 'danger',
    // A rejected promise keeps the question open, with Delete usable again.
    onOk: async () => {
      try {
        await deleteMember(member.id)
      } catch (error) {
        message.error(`${member.name} was not deleted.`)
        throw error
      }
      message.success(`Deleted ${member.name}.`)
      void load()
    },
    // The pressed button leaves with its row, so the focus goes to the heading.
    afterClose: () => setTimeout(() => heading.value?.focus(), 400),
  })
}

onMounted(load)
onBeforeUnmount(() => controller?.abort())
</script>

<template>
  <div class="flex flex-wrap items-center justify-between gap-3">
    <h1 ref="heading" tabindex="-1" class="text-xl font-semibold">Members</h1>
    <IButton variant="primary" @click="openDialog(null)">Add member</IButton>
  </div>

  <form role="search" class="mt-4 flex gap-2" @submit.prevent="search(typed)">
    <IInput v-model="typed" class="min-w-0 flex-1" aria-label="Search members" placeholder="Name or email" />
    <IButton native-type="submit">Search</IButton>
  </form>

  <IAlert v-if="failed" variant="danger" message="The members did not load." class="mt-4">
    <template #action><IButton @click="load">Retry</IButton></template>
  </IAlert>

  <p v-if="loading && !loaded" role="status" class="py-10 text-center text-ink-muted">Loading members…</p>

  <template v-else-if="loaded">
    <div v-if="!rows.length" class="mt-6">
      <IEmpty :title="query.search ? 'No match' : 'No members yet'" :description="query.search ? `No member matches “${query.search}”.` : 'Add the first member.'">
        <template #action>
          <IButton v-if="query.search" @click="search('')">Clear search</IButton>
          <IButton v-else variant="primary" @click="openDialog(null)">Add member</IButton>
        </template>
      </IEmpty>
    </div>

    <template v-else>
      <!-- A table on a wide screen, cards on a phone. `display: none` hides the other one from everybody. -->
      <ITable class="mt-4 max-md:hidden" :columns="columns" :data-source="rows" row-key="id" size="middle" :loading="loading" :pagination="false">
        <template #bodyCell="{ column, record }">
          <span v-if="column.key === 'actions'" class="inline-flex gap-2">
            <IButton :aria-label="`Edit ${record.name}`" @click="openDialog(record as Member)">Edit</IButton>
            <IButton danger :aria-label="`Delete ${record.name}`" @click="remove(record as Member)">Delete</IButton>
          </span>
        </template>
      </ITable>
      <ul role="list" class="mt-4 flex flex-col gap-3 md:hidden">
        <li v-for="member in rows" :key="member.id" class="rounded-lg border border-border bg-surface p-4">
          <p class="font-semibold wrap-anywhere">{{ member.name }}</p>
          <p class="text-sm text-ink-muted wrap-anywhere">{{ member.email }}</p>
          <p class="text-sm text-ink-muted">{{ member.group }}</p>
          <div class="mt-3 flex gap-2">
            <IButton :aria-label="`Edit ${member.name}`" @click="openDialog(member)">Edit</IButton>
            <IButton danger :aria-label="`Delete ${member.name}`" @click="remove(member)">Delete</IButton>
          </div>
        </li>
      </ul>
    </template>

    <IPagination v-if="total > PAGE_SIZE" class="mt-4" :model-value="query.page" :page-size="PAGE_SIZE" :total="total" :show-size-changer="false" @change="goTo" />
    <p role="status" class="mt-2 text-sm text-ink-muted">{{ loading ? 'Loading members…' : `${total} members, page ${query.page} of ${pages}` }}</p>
  </template>

  <MemberDialog :open="dialogOpen" :member="editing" @close="dialogOpen = false" @saved="saved" />
</template>
