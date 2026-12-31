import { confirm, IAlert, IButton, IEmpty, IInput, IPagination, ISelect, ITable, ITag, message, type ITableColumn } from '@ispa-tech/element-react'
import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router'
import { deleteMember, GROUPS, listMembers, PAGE_SIZE, type Member, type MemberPage, type MemberQuery } from '../api'
import MemberDialog from '../components/MemberDialog'
import { membersAddress, readQuery } from '../memberQuery'

const groups = [{ value: '', label: 'All groups' }, ...GROUPS.map((group) => ({ value: group as string, label: group as string }))]
const orders = [
  { value: '', label: 'Newest first' },
  { value: 'name', label: 'Name A to Z' },
  { value: '-name', label: 'Name Z to A' },
]
const lastPage = (total: number) => Math.max(1, Math.ceil(total / PAGE_SIZE))

export default function MembersPage() {
  // Search, filter, order and page live in the address: Back, a reload and a shared link all work. See src/memberQuery.ts.
  const [params] = useSearchParams()
  const query = useMemo(() => readQuery(params), [params])
  const navigate = useNavigate()
  // New with every navigation, also to the same address: a search that is sent again asks again.
  const { key } = useLocation()

  const [result, setResult] = useState<MemberPage | null>(null)
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [typed, setTyped] = useState(query.search)
  const [dialog, setDialog] = useState<{ open: boolean; member: Member | null }>({ open: false, member: null })

  /** Asks for another part of the list. A new search, filter or order starts on page 1. */
  const show = (change: Partial<MemberQuery>) => navigate(membersAddress({ ...query, page: 1, ...change }))
  const reload = () => setAttempt((old) => old + 1)

  useEffect(() => setTyped(query.search), [query])

  useEffect(() => {
    // The clean-up aborts the request, so only the newest one counts. An answer to an older one is dropped.
    const controller = new AbortController()
    const { signal } = controller
    setLoading(true)
    listMembers(query, signal)
      .then((answer) => {
        if (signal.aborted) return
        setResult(answer)
        setFailed(false)
        setLoading(false)
        // The last row of the last page was deleted, or the address names a page that is gone.
        const last = lastPage(answer.total)
        if (query.page > last) navigate(membersAddress({ ...query, page: last }), { replace: true })
      })
      .catch(() => {
        if (signal.aborted) return
        setFailed(true)
        setLoading(false)
      })
    return () => controller.abort()
  }, [query, key, attempt, navigate])

  function submitSearch(event: FormEvent) {
    event.preventDefault()
    show({ search: typed.trim() })
  }

  function saved(member: Member) {
    message.success(`${dialog.member ? 'Saved' : 'Added'} ${member.name}.`)
    setDialog((old) => ({ ...old, open: false }))
    // A new member is first in the full list.
    if (dialog.member) reload()
    else show({ search: '', group: '', sort: '' })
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
        reload()
      },
      // The pressed button leaves with its row, so the focus goes to the heading. After Cancel it goes back to the button.
      afterClose: () => deleted && document.getElementById('page-title')?.focus(),
    })
  }

  const edit = (member: Member) => setDialog({ open: true, member })
  const add = <IButton variant="primary" onClick={() => setDialog({ open: true, member: null })}>Add member</IButton>
  const columns: Array<ITableColumn<Member>> = [
    {
      key: 'name',
      title: 'Name',
      render: (_, member) => (
        <>
          <span className="block font-medium wrap-anywhere">{member.name}</span>
          <span className="block text-sm text-ink-muted wrap-anywhere">{member.email}</span>
        </>
      ),
    },
    { key: 'group', title: 'Group', width: 120, render: (_, member) => <ITag>{member.group}</ITag> },
    { key: 'coach', title: 'Coach', width: 160, render: (_, member) => member.coach?.name ?? '–' },
    {
      key: 'actions',
      title: 'Actions',
      width: 170,
      align: 'right',
      render: (_, member) => (
        <span className="inline-flex gap-1">
          <IButton variant="text" size="sm" aria-label={`Edit ${member.name}`} onClick={() => edit(member)}>Edit</IButton>
          <IButton variant="text" size="sm" danger aria-label={`Delete ${member.name}`} onClick={() => remove(member)}>Delete</IButton>
        </span>
      ),
    },
  ]

  function list() {
    // The first load: grey rows, together as high as a full page of members, so that nothing jumps. Later loads keep the old rows.
    if (!result) {
      return (
        <div aria-hidden="true" className="mt-2 flex h-[1220px] flex-col rounded-lg border border-border bg-surface md:h-[583px]">
          {Array.from({ length: PAGE_SIZE }, (_, row) => (
            <div key={row} className="flex flex-1 items-center border-b border-border px-4 last:border-b-0">
              <span className="h-3 w-1/3 rounded bg-surface-hover" />
            </div>
          ))}
        </div>
      )
    }
    if (!result.rows.length) {
      return (
        <div className="mt-2 rounded-lg border border-border bg-surface py-10">
          {query.search || query.group ? (
            <IEmpty title="No match" description="No member fits this search and group." action={<IButton onClick={() => show({ search: '', group: '' })}>Show all members</IButton>} />
          ) : (
            <IEmpty title="No members yet" description="Add the first member." action={add} />
          )}
        </div>
      )
    }
    return (
      <>
        {/* A table on a wide screen, cards on a phone. `display: none` hides the other one from everybody. */}
        <ITable className="mt-2 max-md:hidden" columns={columns} dataSource={result.rows} rowKey="id" size="middle" loading={loading} pagination={false} />
        <ul role="list" className="mt-2 flex flex-col gap-3 md:hidden">
          {result.rows.map((member) => (
            <li key={member.id} className="rounded-lg border border-border bg-surface p-4">
              <div className="flex items-start justify-between gap-3">
                <p className="font-medium wrap-anywhere">{member.name}</p>
                <ITag>{member.group}</ITag>
              </div>
              <p className="text-sm text-ink-muted wrap-anywhere">{member.email}</p>
              <p className="text-sm text-ink-muted">Coach: {member.coach?.name ?? 'none'}</p>
              <div className="mt-3 flex gap-2">
                <IButton aria-label={`Edit ${member.name}`} onClick={() => edit(member)}>Edit</IButton>
                <IButton variant="text" danger aria-label={`Delete ${member.name}`} onClick={() => remove(member)}>Delete</IButton>
              </div>
            </li>
          ))}
        </ul>
        {result.total > PAGE_SIZE && (
          <IPagination className="mt-4" current={query.page} pageSize={PAGE_SIZE} total={result.total} showSizeChanger={false} onChange={(page) => show({ page })} />
        )}
      </>
    )
  }

  const pages = lastPage(result?.total ?? 0)
  const count = result && `${result.total} ${result.total === 1 ? 'member' : 'members'}${pages > 1 ? `, page ${query.page} of ${pages}` : ''}`

  return (
    <>
      <title>Members | Riverside Cycling Club</title>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 id="page-title" tabIndex={-1} className="text-2xl font-semibold">Members</h1>
        {add}
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        <form role="search" className="flex min-w-0 flex-1 basis-72 gap-2" onSubmit={submitSearch}>
          <IInput className="min-w-0 flex-1" aria-label="Search members" placeholder="Name or email" value={typed} onChange={(event) => setTyped(event.target.value)} />
          <IButton type="submit">Search</IButton>
        </form>
        <div className="flex gap-2 max-sm:w-full">
          <ISelect className="w-36 max-sm:flex-1" aria-label="Group" options={groups} value={query.group} onChange={(group) => show({ group: group ?? '' })} />
          <ISelect className="w-36 max-sm:flex-1" aria-label="Order" options={orders} value={query.sort} onChange={(sort) => show({ sort: sort ?? '' })} />
        </div>
      </div>

      {failed ? (
        <IAlert variant="danger" className="mt-4" action={<IButton loading={loading} onClick={reload}>Retry</IButton>}>
          The members did not load.
        </IAlert>
      ) : (
        <>
          <p role="status" className="mt-4 text-sm text-ink-muted">{loading ? 'Loading members…' : count}</p>
          {list()}
        </>
      )}

      <MemberDialog open={dialog.open} member={dialog.member} onClose={() => setDialog((old) => ({ ...old, open: false }))} onSaved={saved} />
    </>
  )
}
