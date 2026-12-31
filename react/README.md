# React starter

A small application with [iSPA Element](https://element.ispa.tech): the members of an invented cycling club, with React 19, strict TypeScript and Vite. Copy this folder and change it.

![The list of members on a wide screen](docs/desktop.png)

**There is no login and no access control. Do not put it online as it is.**

## What you need

Node.js 22.12 or newer in version 22, or 24 and newer, with npm. Check with `node -v` and `npm -v`. Tested with Node.js 24.11.1 and npm 11.6.2; version 22 was not tried.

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
| `npm ci` | Installs exactly what the lock file names |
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
| `src/pages/MembersPage.tsx` | The list: a table, which a phone shows as labels and values, loading, empty and error states, delete |
| `src/components/MemberDialog.tsx` | Add and edit: the checks, and the server's refusal at its field |
| `src/components/CoachSelect.tsx` | A select that searches on the server |
| `src/style.css` | Tailwind, the colours, and what iSPA Element needs |
| `index.html` | The title, and a small script that sets the theme before anything is painted |
| `e2e/smoke.spec.ts` | Browser tests |

The address is kept by React Router and not by a hook of our own, because it already handles Back, links and the base folder, and the third page costs one line.

## Change it

### Add a field, for example a telephone number

1. `src/api.ts`: add `phone` to `Member` and to `MemberInput`, give the invented members a value, and copy it in `store()`.
2. `src/components/MemberDialog.tsx`: add `phone` to `blank`, to the `reset` call in the effect and to `fields`, `phone: { label: 'Telephone' }`, and draw it: `<IFormItem {...form.item('phone')}><IInput {...form.control('phone')} type="tel" /></IFormItem>`.
3. `src/pages/MembersPage.tsx`: add a column to `columns`. On a phone it becomes one more line of each record, with the title of the column as its label.
4. In the same page, raise the height of the grey placeholder for a phone, `h-[1312px]`. With one more line in each record it is `h-[1552px]`. Without this the test "does not move the page when the first load ends" fails.
5. Add a test in `e2e/smoke.spec.ts`, then run `npm run build && npm run test:e2e`.

### Add a validation rule

Add `rules` to the field in `MemberDialog.tsx`. An empty field passes unless a rule says `required`:

```ts
phone: { label: 'Telephone', rules: [{ pattern: /^\+?[0-9 ]{6,20}$/, message: 'Enter a telephone number.' }] },
```

With your own API the server has to check the same, and answers 422 as described below.

### Change the colours

Add this at the end of `src/style.css`. It replaces the brand ladder, so buttons, links, the focus ring, the current menu entry and the page numbers change together, in both themes. Write any other colour of Tailwind for `violet`; its 700 has to carry white text, and the axe tests of both themes report a pair that is too faint.

```css
:root {
  --color-brand-50: var(--color-violet-50);
  --color-brand-100: var(--color-violet-100);
  --color-brand-200: var(--color-violet-200);
  --color-brand-300: var(--color-violet-300);
  --color-brand-400: var(--color-violet-400);
  --color-brand-500: var(--color-violet-500);
  --color-brand-600: var(--color-violet-600);
  --color-brand-700: var(--color-violet-700);
  --color-brand-800: var(--color-violet-800);
  --color-brand-900: var(--color-violet-900);
  --color-brand-950: var(--color-violet-950);
}
.dark,
[data-theme='dark'] {
  --color-primary-soft: color-mix(in srgb, var(--color-violet-500) 18%, transparent);
}
```

The switch in the menu offers light, dark and the system, and remembers the choice. [Theming](https://element.ispa.tech/en/guides/theming.md) lists the names of the colours. In your own markup use the utilities made from them, such as `bg-surface`, `text-ink-muted` and `border-border`: they follow the theme.

### Add a page

1. A component in `src/pages`, with a `<title>` element like the one in `OverviewPage.tsx`. Without it the window keeps the title of the page before.
2. A `<Route>` in `src/App.tsx`, above the `*` route.
3. A line in `pages` of `src/components/MainMenu.tsx`.
4. A shape for its icon in `src/components/AppIcon.tsx`.

### Add a second list

1. Give the subject a file of its own beside `src/api.ts`, with its types and functions.
2. Copy `MembersPage.tsx` and `MemberDialog.tsx`, and change the columns and the fields. `stack` on the table shows each record as labels and values on a phone.
3. Do the same in `src/memberQuery.ts` (a copy for the new address) and `src/App.tsx` (the route).
4. Add the line in the menu, and copy the browser tests of the list. Adjust the two placeholder heights (`h-[1312px]` for a phone, `md:h-[583px]` for the table).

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

## When something goes wrong

| What you see | What to do |
| --- | --- |
| `npm ci can only install packages when your package.json and package-lock.json … are in sync` | A version in `package.json` was changed by hand. Run `npm install` once and commit the lock file |
| `Executable doesn't exist at …` in the tests | Run `npx playwright install chromium` |
| `http://localhost:4472 is already used` in the tests | Another program has the port: `PORT=5000 npm run test:e2e` |
| `Port 5173 is in use, trying another one...` from `npm run dev` | Open the address that is printed |
| `npm warn EBADENGINE Unsupported engine` | Your Node.js is outside the range above. npm goes on anyway; check `node -v` and install Node.js 24 |
| You ran `npm install` in place of `npm ci` | With these exact versions the lock file stays as it was. Check with `git diff package-lock.json` |
| The tests see an old page | They run against `dist/`. Run `npm run build` first |
| With your own API, tests fail at the end with `Failed to load resource: … 422` | The browser writes every refused request to the console, and the tests accept no console message. Leave this one out in `beforeEach` of `e2e/smoke.spec.ts` |
| The components have no styles | `src/main.tsx` has to import `@ispa-tech/element-css/tokens.css`, and the components have to come from `@ispa-tech/element-react/styled`, which brings the styles of each one. A component from `@ispa-tech/element-react` has none of its own |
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

A range does not take you into a new year: `^2026.12.28` accepts later releases of 2026 and none of 2027. The starter pins exact numbers, so nothing moves until you move it.

A copy of this folder has no tie to this repository. A later state of the starter is a new copy, which you compare with yours.

## Known limits

- No login and no permissions.
- Closing the dialog drops what was typed, without a question. A press beside the dialog does not close it.
- The texts are English and stand in the components.
- Tested in Chromium only, not in Firefox or Safari and not with a screen reader.
- The form uses the hook `useIspaForm` of iSPA Element. It needs TypeScript 5.4 or newer. A form library that you know fits there too: `IFormItem` takes its message in `error`.

## License

[MIT](LICENSE). The packages in `package.json` have licenses of their own.
