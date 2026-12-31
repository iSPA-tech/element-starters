import { IAlert, IButton, IFormItem, IInput, IModal, ISelect } from '@ispa-tech/element-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ApiError, createMember, GROUPS, updateMember, type Member, type MemberInput } from '../api'

interface Props {
  open: boolean
  member: Member | null
  onClose: () => void
  onSaved: (member: Member) => void
}
type Errors = Partial<Record<keyof MemberInput, string>>

const groups = GROUPS.map((group) => ({ value: group, label: group }))
const blank: MemberInput = { name: '', email: '', group: GROUPS[0] }

function check({ name, email }: MemberInput): Errors {
  const errors: Errors = {}
  if (!name.trim()) errors.name = 'Enter a name.'
  if (!email.trim()) errors.email = 'Enter an email address.'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errors.email = 'Enter a valid email address.'
  return errors
}

export default function MemberDialog({ open, member, onClose, onSaved }: Props) {
  const [model, setModel] = useState<MemberInput>(blank)
  const [errors, setErrors] = useState<Errors>({})
  const [failure, setFailure] = useState('')
  const [saving, setSaving] = useState(false)
  const form = useRef<HTMLFormElement>(null)
  // A ref, not the state: a second Enter can arrive before the next render.
  const busy = useRef(false)

  useEffect(() => {
    if (!open) return
    setModel(member ? { name: member.name, email: member.email, group: member.group } : blank)
    setErrors({})
    setFailure('')
    const frame = requestAnimationFrame(() => form.current?.querySelector('input')?.focus())
    return () => cancelAnimationFrame(frame)
  }, [open, member])

  function set(key: keyof MemberInput, value: string) {
    setModel((old) => ({ ...old, [key]: value }))
    setErrors((old) => ({ ...old, [key]: undefined }))
  }

  /** Shows the messages and moves the focus to the first field that has one. */
  function show(found: Errors) {
    setErrors(found)
    requestAnimationFrame(() => form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus())
  }

  async function save(event: FormEvent) {
    event.preventDefault()
    if (busy.current) return
    setFailure('')
    const found = check(model)
    if (Object.keys(found).length) return show(found)
    busy.current = true
    setSaving(true)
    try {
      onSaved(member ? await updateMember(member.id, model) : await createMember(model))
    } catch (error) {
      // The dialog stays open and keeps what was typed.
      if (error instanceof ApiError && error.status === 422) {
        show(Object.fromEntries(Object.entries(error.errors).map(([key, texts]) => [key, texts[0]])))
      } else setFailure('Saving failed. Your changes are still here.')
    } finally {
      busy.current = false
      setSaving(false)
    }
  }

  function close() {
    if (!busy.current) onClose()
  }

  return (
    <IModal open={open} title={member ? 'Edit member' : 'Add member'} footer={null} onClose={close}>
      <form ref={form} noValidate onSubmit={save}>
        {failure && <IAlert variant="danger" className="mb-4">{failure}</IAlert>}
        <IFormItem label="Name" htmlFor="member-name" required error={errors.name}>
          <IInput id="member-name" value={model.name} onChange={(event) => set('name', event.target.value)} />
        </IFormItem>
        <IFormItem label="Email" htmlFor="member-email" required error={errors.email}>
          <IInput id="member-email" type="email" value={model.email} onChange={(event) => set('email', event.target.value)} />
        </IFormItem>
        <IFormItem label="Group" htmlFor="member-group" required error={errors.group}>
          <ISelect id="member-group" options={groups} value={model.group} onChange={(next) => set('group', String(next))} />
        </IFormItem>
        <div className="flex justify-end gap-2">
          <IButton onClick={close}>Cancel</IButton>
          <IButton type="submit" variant="primary" loading={saving}>Save</IButton>
        </div>
      </form>
    </IModal>
  )
}
