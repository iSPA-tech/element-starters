import { IAlert, IButton } from '@ispa-tech/element-react/styled'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { getSummary, GROUPS, type Summary } from '../api'
import { membersAddress } from '../memberQuery'

const files = [
  ['src/pages/OverviewPage.tsx', 'This page.'],
  ['src/pages/MembersPage.tsx', 'The list: search, filter, pages, edit and delete.'],
  ['src/components/MemberDialog.tsx', 'The form, its checks and the answers of the server.'],
  ['src/api.ts', 'The invented data. Put your own API here.'],
]

export default function OverviewPage() {
  const [summary, setSummary] = useState<Summary>()
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    setLoading(true)
    getSummary(signal)
      .then((answer) => {
        if (signal.aborted) return
        setSummary(answer)
        setFailed(false)
        setLoading(false)
      })
      .catch(() => {
        if (signal.aborted) return
        setFailed(true)
        setLoading(false)
      })
    return () => controller.abort()
  }, [attempt])

  const tiles = [
    { label: 'All members', group: '', count: summary?.total },
    ...GROUPS.map((group) => ({ label: group, group, count: summary?.groups.find(({ name }) => name === group)?.count })),
  ]

  return (
    <>
      <title>Overview | Riverside Cycling Club</title>
      <h1 className="text-2xl font-semibold">Overview</h1>

      {failed ? (
        <IAlert variant="danger" className="mt-6" action={<IButton loading={loading} onClick={() => setAttempt((old) => old + 1)}>Retry</IButton>}>
          The numbers did not load.
        </IAlert>
      ) : (
        <section aria-label="Members in each group" className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {tiles.map((tile) => (
            <Link key={tile.label} to={membersAddress({ group: tile.group })} className="rounded-lg border border-border bg-surface p-4 hover:border-border-strong hover:bg-surface-hover">
              <span className="block text-sm text-ink-muted">{tile.label}</span>
              <span className="mt-1 block text-2xl font-semibold tabular-nums">{tile.count ?? '…'}</span>
            </Link>
          ))}
        </section>
      )}

      <section className="mt-6 rounded-lg border border-border bg-surface p-4 md:p-6">
        <h2 className="font-semibold">Where to start</h2>
        <dl className="mt-3 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-[auto_1fr] sm:gap-y-2">
          {files.map(([file, text]) => (
            <div key={file} className="contents">
              <dt className="font-mono wrap-anywhere">{file}</dt>
              <dd className="text-ink-muted max-sm:mb-2">{text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <IAlert variant="warning" className="mt-6">This starter has no login and no access control. Add both before you put it online.</IAlert>
    </>
  )
}
