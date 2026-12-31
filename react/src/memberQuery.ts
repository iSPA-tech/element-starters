import { GROUPS, type MemberQuery } from './api'

/** What the address asks for. Anybody can type an address, so a value that makes no sense counts as left out. */
export function readQuery(params: URLSearchParams): MemberQuery {
  const sort = params.get('sort') ?? ''
  return {
    search: params.get('search') ?? '',
    group: GROUPS.find((name) => name === params.get('group')) ?? '',
    sort: sort === 'name' || sort === '-name' ? sort : '',
    page: Math.max(1, Math.trunc(Number(params.get('page'))) || 1),
  }
}

/** The address of a query, without the parts that are as they are at the start. */
export function membersAddress({ search = '', group = '', sort = '', page = 1 }: Partial<MemberQuery>) {
  const params = new URLSearchParams()
  if (search) params.set('search', search)
  if (group) params.set('group', group)
  if (sort) params.set('sort', sort)
  if (page > 1) params.set('page', String(page))
  return `/members${params.size ? `?${params}` : ''}`
}
