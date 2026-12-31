// The only file that knows where the data comes from.
//
// CONNECT A REAL BACKEND HERE: keep the types and the functions at the end, replace their bodies with `fetch` calls,
// and delete everything under "Mock". The pages do not change. See README, "Use your own API".

export const GROUPS = ['Road', 'Trail', 'Family'] as const
export const PAGE_SIZE = 8

export type Coach = { id: number; name: string }
export type Member = { id: number; name: string; email: string; group: string; coach: Coach | null }
export type MemberInput = { name: string; email: string; group: string; coachId: number | null }
/** An empty text means: no search, every group, newest first. `sort` is `name` or `-name`. */
export type MemberQuery = { search: string; group: string; sort: string; page: number }
export type MemberPage = { rows: Member[]; total: number }
export type Summary = { total: number; groups: Array<{ name: string; count: number }> }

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

// ---- Mock: invented people, in memory, back to the start after a reload. ----

const COACHES: Coach[] = [
  'Alba North', 'Boris Finch', 'Celia Marlow', 'Dilan West', 'Edda Quist', 'Femi Sol', 'Gil Harrow', 'Hanne Berg', 'Ivo Lark', 'June Tarn',
].map((name, i) => ({ id: i + 1, name }))
const NAMES = [
  'Ada Fern', 'Bruno Kale', 'Carla Moss', 'Dario Penn', 'Elin Shore', 'Farid Vale', 'Greta Holm', 'Hugo Lind',
  'Ines Brook', 'Jonas Reed', 'Kira Stone', 'Lasse Birch', 'Mira Dale', 'Nils Croft', 'Olga Marsh', 'Pavel Dune',
  'Rhea Glen', 'Sami Ford', 'Tilde Ash', 'Uma Wren',
]
// To see the other states: `?fail=1` in the address makes the first request fail, `?empty=1` starts without members.
const start = new URLSearchParams(location.search)
let failNext = start.get('fail') === '1'
let members: Member[] = (start.get('empty') === '1' ? [] : NAMES).map((name, i) => ({
  id: i + 1,
  name,
  email: `${name.toLowerCase().replace(' ', '.')}@example.org`,
  group: GROUPS[i % GROUPS.length]!,
  coach: i % 4 === 0 ? null : COACHES[i % COACHES.length]!,
})).reverse()
let nextId = NAMES.length + 1

/** The way to the server and back. */
function travel(signal?: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => {
      if (!failNext) return resolve()
      failNext = false
      reject(new ApiError(500))
    }, 300)
    signal?.addEventListener('abort', () => {
      clearTimeout(timer)
      reject(signal.reason)
    })
  })
}

/** What only the server can check. The address fail@example.org shows what happens when saving breaks. */
function store(input: MemberInput, id: number): Member {
  const email = input.email.trim()
  if (email === 'fail@example.org') throw new ApiError(500)
  if (members.some((m) => m.id !== id && m.email.toLowerCase() === email.toLowerCase())) {
    throw new ApiError(422, { email: ['This email address is already used by another member.'] })
  }
  return { id, name: input.name.trim(), email, group: input.group, coach: COACHES.find((c) => c.id === input.coachId) ?? null }
}

const matches = (text: string, search: string) => text.toLowerCase().includes(search.trim().toLowerCase())

// ---- The functions that the pages call. ----

export async function getSummary(signal?: AbortSignal): Promise<Summary> {
  await travel(signal)
  return { total: members.length, groups: GROUPS.map((name) => ({ name, count: members.filter((m) => m.group === name).length })) }
}

export async function listMembers(query: MemberQuery, signal?: AbortSignal): Promise<MemberPage> {
  await travel(signal)
  const found = members.filter((m) => matches(`${m.name} ${m.email}`, query.search) && (!query.group || m.group === query.group))
  if (query.sort) found.sort((a, b) => a.name.localeCompare(b.name) * (query.sort === '-name' ? -1 : 1))
  return { rows: found.slice((query.page - 1) * PAGE_SIZE, query.page * PAGE_SIZE), total: found.length }
}

/** The first five coaches whose name matches. */
export async function searchCoaches(search: string, signal?: AbortSignal): Promise<Coach[]> {
  await travel(signal)
  return COACHES.filter((coach) => matches(coach.name, search)).slice(0, 5)
}

export async function createMember(input: MemberInput): Promise<Member> {
  await travel()
  const member = store(input, nextId)
  nextId += 1
  members = [member, ...members]
  return member
}

export async function updateMember(id: number, input: MemberInput): Promise<Member> {
  await travel()
  const member = store(input, id)
  members = members.map((m) => (m.id === id ? member : m))
  return member
}

export async function deleteMember(id: number): Promise<void> {
  await travel()
  members = members.filter((m) => m.id !== id)
}
