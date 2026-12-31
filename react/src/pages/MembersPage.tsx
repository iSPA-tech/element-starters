import { confirm, IAlert, IButton, IEmpty, IInput, IPagination, ITable, message, type ITableColumn } from '@ispa-tech/element-react'
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { deleteMember, listMembers, PAGE_SIZE, type Member, type MemberPage } from '../api'
import MemberDialog from '../components/MemberDialog'

export default function MembersPage() {
  // What was asked for. A new object asks again, also for the same words and page.
  const [query, setQuery] = useState({ search: '', page: 1 })
  const [typed, setTyped] = useState('')
  const [result, setResult] = useState<MemberPage | null>(null)
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)
  const [dialog, setDialog] = useState<{ open: boolean; member: Member | null }>({ open: false, member: null })
  const heading = useRef<HTMLHeadingElement>(null)

  const total = result?.total ?? 0
  const rows = result?.rows ?? []
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const reload = useCallback(() => setQuery((old) => ({ ...old })), [])

  // Only the answer to the newest request is shown; an older one that arrives late is dropped.
  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setFailed(false)
    listMembers(query, controller.signal)
      .then((answer) => {
        if (controller.signal.aborted) return
        const last = Math.max(1, Math.ceil(answer.total / PAGE_SIZE))
        // Rows were removed and this page is gone.
        if (query.page > last) return setQuery({ ...query, page: last })
        setResult(answer)
        setLoading(false)
      })
      .catch(() => {
        if (controller.signal.aborted) return
        setFailed(true)
        setLoading(false)
      })
    return () => controller.abort()
  }, [query])

  function search(text: string) {
    setTyped(text)
    setQuery({ search: text, page: 1 })
  }

  function submitSearch(event: FormEvent) {
    event.preventDefault()
    search(typed)
  }

  function saved(member: Member) {
    message.success(`${dialog.member ? 'Saved' : 'Added'} ${member.name}.`)
    setDialog((old) => ({ ...old, open: false }))
    // A new member is first in the list: show page 1 without a search.
    if (!dialog.member) search('')
    else reload()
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
        reload()
      },
      // The pressed button leaves with its row, so the focus goes to the heading.
      afterClose: () => setTimeout(() => heading.current?.focus(), 400),
    })
  }

  const actions = (member: Member) => (
    <span className="inline-flex gap-2">
      <IButton aria-label={`Edit ${member.name}`} onClick={() => setDialog({ open: true, member })}>Edit</IButton>
      <IButton danger aria-label={`Delete ${member.name}`} onClick={() => remove(member)}>Delete</IButton>
    </span>
  )
  const columns: Array<ITableColumn<Member>> = [
    { title: 'Name', dataIndex: 'name' },
    { title: 'Email', dataIndex: 'email' },
    { title: 'Group', dataIndex: 'group' },
    { title: 'Actions', key: 'actions', align: 'right', render: (_, member) => actions(member) },
  ]
  const add = <IButton variant="primary" onClick={() => setDialog({ open: true, member: null })}>Add member</IButton>

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 ref={heading} tabIndex={-1} className="text-xl font-semibold">Members</h1>
        {add}
      </div>

      <form role="search" className="mt-4 flex gap-2" onSubmit={submitSearch}>
        <IInput className="min-w-0 flex-1" aria-label="Search members" placeholder="Name or email" value={typed} onChange={(event) => setTyped(event.target.value)} />
        <IButton type="submit">Search</IButton>
      </form>

      {failed && (
        <IAlert variant="danger" className="mt-4" action={<IButton onClick={reload}>Retry</IButton>}>
          The members did not load.
        </IAlert>
      )}

      {!result && loading && <p role="status" className="py-10 text-center text-ink-muted">Loading members…</p>}

      {result && (
        <>
          {!rows.length ? (
            <div className="mt-6">
              <IEmpty
                title={query.search ? 'No match' : 'No members yet'}
                description={query.search ? `No member matches “${query.search}”.` : 'Add the first member.'}
                action={query.search ? <IButton onClick={() => search('')}>Clear search</IButton> : add}
              />
            </div>
          ) : (
            <>
              {/* A table on a wide screen, cards on a phone. `display: none` hides the other one from everybody. */}
              <ITable className="mt-4 max-md:hidden" columns={columns} dataSource={rows} rowKey="id" size="middle" loading={loading} pagination={false} />
              <ul role="list" className="mt-4 flex flex-col gap-3 md:hidden">
                {rows.map((member) => (
                  <li key={member.id} className="rounded-lg border border-border bg-surface p-4">
                    <p className="font-semibold wrap-anywhere">{member.name}</p>
                    <p className="text-sm text-ink-muted wrap-anywhere">{member.email}</p>
                    <p className="text-sm text-ink-muted">{member.group}</p>
                    <div className="mt-3">{actions(member)}</div>
                  </li>
                ))}
              </ul>
            </>
          )}
          {total > PAGE_SIZE && (
            <IPagination className="mt-4" current={query.page} pageSize={PAGE_SIZE} total={total} showSizeChanger={false} onChange={(page) => setQuery((old) => ({ ...old, page }))} />
          )}
          <p role="status" className="mt-2 text-sm text-ink-muted">{loading ? 'Loading members…' : `${total} members, page ${query.page} of ${pages}`}</p>
        </>
      )}

      <MemberDialog open={dialog.open} member={dialog.member} onClose={() => setDialog((old) => ({ ...old, open: false }))} onSaved={saved} />
    </>
  )
}
