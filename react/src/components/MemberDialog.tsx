import { IAlert, IButton, IFormItem, IInput, IModal, ISelect, useIspaForm } from '@ispa-tech/element-react/styled'
import { useEffect, useState } from 'react'
import { ApiError, createMember, GROUPS, updateMember, type Member, type MemberInput } from '../api'
import CoachSelect from './CoachSelect'

interface Props {
  open: boolean
  member: Member | null
  onClose: () => void
  onSaved: (member: Member) => void
}

const groups = GROUPS.map((group) => ({ value: group, label: group }))
const blank: MemberInput = { name: '', email: '', group: GROUPS[0], coachId: null }

export default function MemberDialog({ open, member, onClose, onSaved }: Props) {
  const [failure, setFailure] = useState('')
  const form = useIspaForm<MemberInput>({
    initial: blank,
    fields: {
      name: { label: 'Name', rules: [{ required: true, whitespace: true, message: 'Enter a name.' }] },
      email: { label: 'Email', rules: [{ required: true, whitespace: true, message: 'Enter an email address.' }, { pattern: /^\s*([^\s@]+@[^\s@]+\.[^\s@]+)?\s*$/, message: 'Enter a valid email address.' }] },
      group: { label: 'Group' },
      coachId: { label: 'Coach' },
    },
    async onSubmit(values, { setErrors }) {
      setFailure('')
      try {
        onSaved(member ? await updateMember(member.id, values) : await createMember(values))
      } catch (error) {
        // The dialog stays open and keeps what was typed. A refusal of the server goes to its field.
        if (error instanceof ApiError && error.status === 422) setErrors(error.errors)
        else setFailure('Saving failed. Your changes are still here.')
      }
    },
  })
  const { reset, props: { ref } } = form

  useEffect(() => {
    if (!open) return
    reset(member ? { name: member.name, email: member.email, group: member.group, coachId: member.coach?.id ?? null } : blank)
    setFailure('')
    const frame = requestAnimationFrame(() => ref.current?.querySelector('input')?.focus())
    return () => cancelAnimationFrame(frame)
  }, [open, member, reset, ref])

  function close() {
    if (!form.pending) onClose()
  }

  return (
    // `maskClosable` is off, so that a press beside the dialog does not lose what was typed.
    <IModal open={open} title={member ? 'Edit member' : 'Add member'} footer={null} maskClosable={false} destroyOnClose onClose={close}>
      <form {...form.props}>
        {failure && <IAlert variant="danger" className="mb-4">{failure}</IAlert>}
        <IFormItem {...form.item('name')}>
          <IInput {...form.control('name')} />
        </IFormItem>
        <IFormItem {...form.item('email')}>
          <IInput {...form.control('email')} type="email" />
        </IFormItem>
        <IFormItem {...form.item('group')} required>
          <ISelect {...form.control('group')} options={groups} />
        </IFormItem>
        <IFormItem {...form.item('coachId')}>
          <CoachSelect {...form.control('coachId')} current={member?.coach ?? null} />
        </IFormItem>
        <div className="flex justify-end gap-2">
          <IButton onClick={close}>Cancel</IButton>
          <IButton type="submit" variant="primary" loading={form.pending}>Save</IButton>
        </div>
      </form>
    </IModal>
  )
}
