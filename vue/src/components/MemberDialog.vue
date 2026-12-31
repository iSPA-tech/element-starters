<script setup lang="ts">
import { IAlert, IButton, IForm, IFormItem, IInput, IModal, ISelect } from '@ispa-tech/element-vue'
import { nextTick, reactive, ref, watch } from 'vue'
import { ApiError, createMember, GROUPS, updateMember, type Member, type MemberInput } from '../api'
import CoachSelect from './CoachSelect.vue'

const props = defineProps<{ open: boolean; member: Member | null }>()
const emit = defineEmits<{ close: []; saved: [member: Member] }>()

const groups = GROUPS.map((group) => ({ value: group, label: group }))
const rules = {
  name: [{ required: true, whitespace: true, message: 'Enter a name.' }],
  email: [
    { required: true, message: 'Enter an email address.' },
    { type: 'email' as const, message: 'Enter a valid email address.' },
  ],
  group: [{ required: true, message: 'Choose a group.' }],
}

const model = reactive<MemberInput>({ name: '', email: '', group: GROUPS[0], coachId: null })
const form = ref<InstanceType<typeof IForm>>()
const fields = ref<HTMLElement>()
const saving = ref(false)
const failure = ref('')

watch(
  () => props.open,
  async (open) => {
    if (!open) return
    const { name = '', email = '', group = GROUPS[0], coach = null } = props.member ?? {}
    Object.assign(model, { name, email, group, coachId: coach?.id ?? null })
    failure.value = ''
    await nextTick()
    fields.value?.querySelector('input')?.focus()
  },
)

function close() {
  if (!saving.value) emit('close')
}

/** `values` is the object of `finish` itself: the form knows by it which submit is answered. */
async function save(values: Record<string, unknown>) {
  if (saving.value) return
  saving.value = true
  failure.value = ''
  try {
    const input = { ...model }
    const member = props.member ? await updateMember(props.member.id, input) : await createMember(input)
    emit('saved', member)
  } catch (error) {
    // The dialog stays open and keeps what was typed. A refusal of the server goes to its field.
    if (error instanceof ApiError && error.status === 422) form.value?.setFieldErrors(error.errors, values)
    else failure.value = 'Saving failed. Your changes are still here.'
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <!-- `mask-closable` is off, so that a press beside the dialog does not lose what was typed. -->
  <IModal :model-value="open" :title="member ? 'Edit member' : 'Add member'" :footer="null" :mask-closable="false" destroy-on-close @cancel="close">
    <IForm ref="form" :model="model" :rules="rules" layout="vertical" @finish="save">
      <IAlert v-if="failure" variant="danger" :message="failure" class="mb-4" />
      <div ref="fields">
        <IFormItem label="Name" name="name"><IInput v-model="model.name" /></IFormItem>
        <IFormItem label="Email" name="email"><IInput v-model="model.email" type="email" /></IFormItem>
        <IFormItem label="Group" name="group"><ISelect v-model="model.group" :options="groups" /></IFormItem>
        <IFormItem label="Coach" name="coachId"><CoachSelect v-model="model.coachId" :current="member?.coach ?? null" /></IFormItem>
      </div>
      <div class="flex justify-end gap-2">
        <!-- `mousedown.prevent` is a workaround. Without it the empty field loses the focus and shows its message, and when that moves
             the button, the click misses it (seen with iSPA Element 2026.12.25). -->
        <IButton @mousedown.prevent @click="close">Cancel</IButton>
        <IButton native-type="submit" variant="primary" :loading="saving">Save</IButton>
      </div>
    </IForm>
  </IModal>
</template>
