import { ISelect } from '@ispa-tech/element-react/styled'
import { useEffect, useRef, useState } from 'react'
import { searchCoaches, type Coach } from '../api'

interface Props {
  id: string
  /** The coach that is chosen at the start, so that the name shows before anything was searched. */
  current: Coach | null
  value: number | null
  onChange: (id: number | null) => void
}

export default function CoachSelect({ id, current, value, onChange }: Props) {
  // The coaches and the text they answer change together. `optionsFor` keeps a result of an older search from being chosen.
  const [answer, setAnswer] = useState<{ search: string; coaches: Coach[] }>({ search: '', coaches: current ? [current] : [] })
  const [loading, setLoading] = useState(false)
  const [failed, setFailed] = useState(false)
  const running = useRef<AbortController>(undefined)

  async function search(text: string) {
    running.current?.abort()
    const { signal } = (running.current = new AbortController())
    setLoading(true)
    setFailed(false)
    let coaches: Coach[] = []
    try {
      coaches = await searchCoaches(text, signal)
    } catch {
      if (!signal.aborted) setFailed(true)
    }
    // A newer search has started: this answer comes too late.
    if (signal.aborted) return
    setAnswer({ search: text, coaches })
    setLoading(false)
  }

  useEffect(() => {
    void search('')
    return () => running.current?.abort()
  }, [])

  return (
    <ISelect<number>
      id={id}
      showSearch
      allowClear
      placeholder="No coach"
      filterOption={false}
      options={answer.coaches.map((coach) => ({ value: coach.id, label: coach.name }))}
      optionsFor={answer.search}
      loading={loading}
      emptyText={loading ? 'Searching…' : failed ? 'The coaches did not load. Type to try again.' : 'No coach found.'}
      value={value}
      onSearch={search}
      onChange={(next) => {
        onChange(next ?? null)
        // The choice empties the typed text, so the first coaches come back.
        void search('')
      }}
    />
  )
}
