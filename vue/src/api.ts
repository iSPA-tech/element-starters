// The only file that knows where the data comes from.
//
// CONNECT A REAL BACKEND HERE: keep the types and the four exported functions, replace their bodies with `fetch`
// calls, and delete everything under "Mock". The pages do not change. See README, "Connect a backend".

export const GROUPS = ['Road', 'Trail', 'Family'] as const
export const PAGE_SIZE = 8

export type Member = { id: number; name: string; email: string; group: string }
export type MemberInput = Omit<Member, 'id'>
export type MemberPage = { rows: Member[]; total: number }

/** What a failed request rejects with. `errors` is the body of a 422 answer: field name, then messages. */
export class ApiError extends Error {
  status: number
  errors: Record<string, string[]>
  constructor(status: number, errors: Record<string, string[]> = {}) {
    super(`Request failed with status ${status}`)
    this.status = status
    this.errors = errors
  }
}

// ---- Mock: data in memory, gone after a reload. ----

const NAMES = [
  'Ada Fern', 'Bruno Kale', 'Carla Moss', 'Dario Penn', 'Elin Shore', 'Farid Vale', 'Greta Holm', 'Hugo Lind',
  'Ines Brook', 'Jonas Reed', 'Kira Stone', 'Lasse Birch', 'Mira Dale', 'Nils Croft', 'Olga Marsh', 'Pavel Dune',
  'Rhea Glen', 'Sami Ford', 'Tilde Ash', 'Uma Wren',
]
let members: Member[] = NAMES.map((name, i) => ({
  id: i + 1,
  name,
  email: `${name.toLowerCase().replace(' ', '.')}@example.org`,
  group: GROUPS[i % GROUPS.length]!,
})).reverse()
let nextId = members.length + 1
// `?fail=1` in the address makes the first list request fail, to see the error state and Retry.
let failNext = new URLSearchParams(globalThis.location?.search).get('fail') === '1'

function delay(signal?: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, 300)
    signal?.addEventListener('abort', () => {
      clearTimeout(timer)
      reject(signal.reason)
    })
  })
}

/** The checks that only the server can make. */
function refuse(input: MemberInput, id?: number) {
  if (members.some((m) => m.id !== id && m.email.toLowerCase() === input.email.trim().toLowerCase())) {
    throw new ApiError(422, { email: ['This email address is already used by another member.'] })
  }
}

// ---- The functions that the pages call. ----

export async function listMembers(query: { search: string; page: number }, signal?: AbortSignal): Promise<MemberPage> {
  await delay(signal)
  if (failNext) {
    failNext = false
    throw new ApiError(500)
  }
  const needle = query.search.trim().toLowerCase()
  const found = members.filter((m) => `${m.name} ${m.email}`.toLowerCase().includes(needle))
  return { rows: found.slice((query.page - 1) * PAGE_SIZE, query.page * PAGE_SIZE), total: found.length }
}

export async function createMember(input: MemberInput): Promise<Member> {
  await delay()
  refuse(input)
  const member = { ...input, id: nextId++ }
  members = [member, ...members]
  return member
}

export async function updateMember(id: number, input: MemberInput): Promise<Member> {
  await delay()
  refuse(input, id)
  const member = { ...input, id }
  members = members.map((m) => (m.id === id ? member : m))
  return member
}

export async function deleteMember(id: number): Promise<void> {
  await delay()
  members = members.filter((m) => m.id !== id)
}
