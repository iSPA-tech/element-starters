import { createRouter, createWebHistory, type LocationQuery } from 'vue-router'
import { GROUPS, type MemberQuery } from './api'
import MembersPage from './pages/MembersPage.vue'
import OverviewPage from './pages/OverviewPage.vue'

/** What the address asks for. Anybody can type an address, so a value that makes no sense counts as left out. */
function readQuery({ search, group, sort, page }: LocationQuery): MemberQuery {
  return {
    search: typeof search === 'string' ? search : '',
    group: GROUPS.find((name) => name === group) ?? '',
    sort: sort === 'name' || sort === '-name' ? sort : '',
    page: Math.max(1, Math.trunc(Number(page)) || 1),
  }
}

/** The address of a query, without the parts that are as they are at the start. */
export function membersAddress({ search, group, sort, page }: MemberQuery) {
  return { path: '/members', query: { search: search || undefined, group: group || undefined, sort: sort || undefined, page: page > 1 ? page : undefined } }
}

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', component: OverviewPage, meta: { title: 'Overview' } },
    { path: '/members', component: MembersPage, meta: { title: 'Members' }, props: (route) => ({ query: readQuery(route.query) }) },
    { path: '/:unknown(.*)*', redirect: '/' },
  ],
})

router.afterEach((to) => {
  document.title = `${String(to.meta.title)} | Riverside Cycling Club`
})
