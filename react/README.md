# React starter

A small application with [iSPA Element](https://element.ispa.tech): the members of an invented cycling club, with React 19, strict TypeScript and Vite. Copy this folder and change it.

![The list of members on a wide screen](docs/desktop.png)

**There is no login and no access control. Do not put it online as it is.**

## What you need

Node.js 24, or version 22 from 22.12, with npm.

## Start

In this folder:

```sh
npm ci
npm run dev
```

Open the address that is printed. The first page names the files to edit.

The data is invented and lives in the page: a reload brings it back to the start. To see the other states, open `/members?fail=1` (the first request fails), `/members?empty=1` (no members), or save a member with the email `fail@example.org` (saving fails).

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Type check, then the finished files in `dist/` |
| `npm run preview` | Serves `dist/` on this computer |
| `npx playwright install chromium` | Once, before the first browser test |
| `npm run test:e2e` | Browser tests against `dist/`, so build first. They use port 4472 (`PORT=5000 npm run test:e2e` for another one) |

## Where things are

| File | What it holds |
| --- | --- |
| `src/api.ts` | The types and the invented data. **The only file that knows where the data comes from** |
| `src/App.tsx` | The pages and the shell: menu at the side or in a drawer on a phone, toast and confirm hosts |
| `src/memberQuery.ts` | How search, filter, order and page stand in the address |
| `src/components/MainMenu.tsx` | The links of the menu and the theme switch |
| `src/pages/OverviewPage.tsx` | The first page |
| `src/pages/MembersPage.tsx` | The list: table, cards on a phone, loading, empty and error states, delete |
| `src/components/MemberDialog.tsx` | Add and edit: the checks, and the server's refusal at its field |
| `src/components/CoachSelect.tsx` | A select that searches on the server |
| `src/style.css` | Tailwind, the colours, and what iSPA Element needs |
| `index.html` | The title, and a small script that sets the theme before anything is painted |
| `e2e/smoke.spec.ts` | Browser tests |

A new page needs a file in `src/pages`, a line in `src/App.tsx` and a line in `src/components/MainMenu.tsx`, with an icon in `src/components/AppIcon.tsx`.

A second list, with another subject:

1. Give the subject a file of its own beside `src/api.ts`, with its types and functions.
2. Copy `MembersPage.tsx` and `MemberDialog.tsx`, and change the columns, the cards and the fields. The cards are what a phone shows instead of the table.
3. Do the same in `src/memberQuery.ts` (a copy for the new address) and `src/App.tsx` (the route).
4. Add the line in the menu, and copy the browser tests of the list.

When the rows of a list change their height, change the two heights of the grey placeholder in the page too (`h-[1220px]` with cards, `md:h-[583px]` with the table). Otherwise the page jumps when the first load ends, and the test "does not move the page when the first load ends" says so.

The address is kept by React Router and not by a hook of our own, because it already handles Back, links and the base folder, and the third page costs one line.

## Use your own API

Keep the types and the functions of `src/api.ts`, and replace everything from the line "Mock" to the end of the file with requests:

```ts
async function send<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`/api${path}`, { ...init, headers: { Accept: 'application/json', 'Content-Type': 'application/json' } })
  if (!response.ok) throw new ApiError(response.status, response.status === 422 ? (await response.json()).errors : {})
  return response.status === 204 ? (undefined as T) : response.json()
}

export const getSummary = (signal?: AbortSignal) => send<Summary>('/members/summary', { signal })
export const listMembers = ({ page, ...query }: MemberQuery, signal?: AbortSignal) =>
  send<MemberPage>(`/members?${new URLSearchParams({ ...query, page: String(page) })}`, { signal })
export const searchCoaches = (search: string, signal?: AbortSignal) => send<Coach[]>(`/coaches?${new URLSearchParams({ search })}`, { signal })
export const createMember = (input: MemberInput) => send<Member>('/members', { method: 'POST', body: JSON.stringify(input) })
export const updateMember = (id: number, input: MemberInput) => send<Member>(`/members/${id}`, { method: 'PUT', body: JSON.stringify(input) })
export const deleteMember = (id: number) => send<void>(`/members/${id}`, { method: 'DELETE' })
```

During development, let Vite pass the requests on, in `vite.config.ts`:

```ts
export default defineConfig({ server: { proxy: { '/api': 'http://localhost:8000' } }, plugins: [react(), tailwindcss()] })
```

What the server has to answer:

| Request | Answer |
| --- | --- |
| `GET /api/members?search=&group=&sort=&page=1` | `{ "rows": [member], "total": 20 }`, one page of eight (`PAGE_SIZE`). `sort` is empty for the newest first, `name` or `-name` |
| `GET /api/members/summary` | `{ "total": 20, "groups": [{ "name": "Road", "count": 7 }] }` |
| `GET /api/coaches?search=al` | `[{ "id": 1, "name": "Alba North" }]`, a few that match |
| `POST /api/members`, `PUT /api/members/1` | The saved member |
| `DELETE /api/members/1` | Status 204 |
| A value that is refused | Status 422 and `{ "errors": { "email": ["The message."] } }`, as Laravel sends it. The message appears at the field |

Add the headers that your login needs in `send`. The server has to check every value and every permission itself; the checks in the page only help the person who types.

## Theme and colours

The switch in the menu offers light, dark and the system, and remembers the choice. To use your own colours, set the tokens at the end of `src/style.css`, for both themes:

```css
:root {
  --color-primary: #1e3a8a;
  --color-primary-hover: #172554;
}
.dark,
[data-theme='dark'] {
  --color-primary: #1d4ed8;
  --color-primary-hover: #1e40af;
}
```

[Theming](https://element.ispa.tech/en/guides/theming.md) lists the names. In your own markup use the utilities made from them, such as `bg-surface`, `text-ink-muted` and `border-border`: they follow the theme.

## When something goes wrong

| What you see | What to do |
| --- | --- |
| `npm ci can only install packages when your package.json and package-lock.json … are in sync` | A version in `package.json` was changed by hand. Run `npm install` once and commit the lock file |
| `Executable doesn't exist at …` in the tests | Run `npx playwright install chromium` |
| `http://localhost:4472 is already used` in the tests | Another program has the port: `PORT=5000 npm run test:e2e` |
| The tests see an old page | They run against `dist/`. Run `npm run build` first |
| With your own API, tests fail at the end with `Failed to load resource: … 422` | The browser writes every refused request to the console, and the tests accept no console message. Leave this one out in `beforeEach` of `e2e/smoke.spec.ts` |
| The components have no styles | `src/main.tsx` has to import `@ispa-tech/element-css/all.css` |
| Every request is sent twice during development | `StrictMode` in `src/main.tsx` runs effects twice there. The first request is aborted |
| After publishing, a reload of `/members` answers 404 | The web server has to answer unknown addresses with `index.html`. For a folder such as `/club/`, also set `base: '/club/'` in `vite.config.ts` |

More: [Troubleshooting](https://element.ispa.tech/en/guides/troubleshooting.md).

## Upgrade iSPA Element

All packages are pinned to an exact version, and the iSPA Element packages have to be on the same one. Read [Upgrading](https://element.ispa.tech/en/guides/upgrading.md), commit your work, and let the tool change the numbers. `2027.1.1` stands for the version you want:

```sh
npx @ispa-tech/element-codemod upgrade --version 2027.1.1 --dry-run   # shows what would change and what to look at
npx @ispa-tech/element-codemod upgrade --version 2027.1.1             # writes package.json
npm install --ignore-scripts --no-workspaces                          # writes the lock file
npx @ispa-tech/element-codemod verify
npm run build && npm run test:e2e
```

## Known limits

- No login and no permissions.
- Closing the dialog drops what was typed, without a question. A press beside the dialog does not close it.
- The texts are English and stand in the components.
- Tested in Chromium only, not in Firefox or Safari and not with a screen reader.
- iSPA Element has no form component for React that checks fields. `MemberDialog.tsx` checks them in a function and gives the messages to `IFormItem`; a form library fits there too.

## License

[MIT](LICENSE). The packages in `package.json` have licenses of their own.
