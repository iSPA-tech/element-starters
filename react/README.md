# Club members starter: React 19 and TypeScript

A small list of the members of an invented cycling club, built with [iSPA Element](https://element.ispa.tech) 2026.12.25. Copy this folder and change it. It stands alone and needs no other part of the repository it came from.

It has: a layout with navigation, a list with search and pages of eight, adding and editing in a dialog, deleting after a question, loading, empty and error states with Retry, validation (also a refusal from the server at its field), a light and dark theme, a layout from 360 px wide, and keyboard use.

**It has no login and no access control. Do not put it online as it is.**

## Requirements

Node.js 22.12 or newer (or 24), with npm. The browser tests also need Chromium, which Playwright installs.

## Start

```sh
npm ci
npm run dev
```

Open the address that is printed. The data lives in the page and is gone after a reload. To see the error state, open `/?fail=1`: the first load of the list fails and Retry works.

Other commands:

```sh
npm run build                      # type check, then build into dist/
npx playwright install chromium    # once
npm run test:e2e                   # 12 browser tests against the build
```

The tests use port 4472; set `PORT` for another one.

## Where things are

| File | What it holds |
| --- | --- |
| `src/api.ts` | Types, the mock data and the four functions that the pages call |
| `src/App.tsx` | Layout: header, navigation, theme switch, toast and confirm hosts |
| `src/pages/MembersPage.tsx` | List, search, pages, states and delete |
| `src/pages/AboutPage.tsx` | The second page |
| `src/components/MemberDialog.tsx` | Add and edit, validation and server errors |
| `src/main.tsx` | Component styles and the stored theme |
| `src/style.css` | Tailwind and the iSPA Element tokens, for the layout |
| `e2e/smoke.spec.ts` | Browser tests, the same as in the Vue starter |

## Connect a backend

Everything about the data is in `src/api.ts`. Keep the types and the four functions `listMembers`, `createMember`, `updateMember` and `deleteMember`, replace their bodies with `fetch` calls, and delete the part under "Mock". For example:

```ts
export async function createMember(input: MemberInput): Promise<Member> {
  const response = await fetch('/api/members', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(input),
  })
  if (!response.ok) throw new ApiError(response.status, response.status === 422 ? (await response.json()).errors : {})
  return response.json()
}
```

The pages expect:

- `listMembers` answers `{ rows, total }` for one page of eight, newest first, and passes its `signal` to `fetch`.
- A refused value rejects with `ApiError(422, { email: ['...'] })`. The keys are the field names, as in a Laravel 422 answer.
- Every other failure rejects too.

The server has to check the values and the permissions again. What the page checks is only a help for the person.

## Raise the iSPA Element version

Raise all iSPA Element packages together, to the same exact version, then build and test:

```sh
npm install --save-exact @ispa-tech/element-react@VERSION @ispa-tech/element-css@VERSION @ispa-tech/element-core@VERSION @ispa-tech/element-tokens@VERSION
npm run build && npm run test:e2e
```

Read the release notes before you raise the version.

## Dependencies

All versions are exact, and `package-lock.json` records the rest.

| Package | Used for |
| --- | --- |
| `react`, `react-dom` | Framework |
| `@ispa-tech/element-react` | Components |
| `@ispa-tech/element-css` | Compiled styles of the components |
| `@ispa-tech/element-tokens` | Colors and other design tokens for the layout |
| `@ispa-tech/element-core` | `applyTheme` and `readTheme` in `main.tsx` |
| `vite`, `@vitejs/plugin-react`, `tailwindcss`, `@tailwindcss/vite`, `typescript`, `@types/*` | Build and type check |
| `@playwright/test`, `@axe-core/playwright` | Browser tests |

## Limits

- No login, no permissions, no protection of any kind.
- The data is a mock in the browser. No real HTTP request has been made with this code.
- Two pages with hash addresses and no router. The search words and the page number are not kept in the address, so a reload or the Back button does not restore them.
- Closing the dialog drops what was typed without a question.
- The texts are in English and are written in the components.
- `all.css` loads the styles of every component. To ship less, import the files of the components you use (see the README of `@ispa-tech/element-react`).
- Tested in Chromium only. Not tested with a screen reader, in Firefox or in Safari.
