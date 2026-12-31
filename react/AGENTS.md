# Notes for coding agents

A small React 19, strict TypeScript and Vite application with iSPA Element. `README.md` has the start, the files and the API contract.

## Commands

- `npm ci`, then `npm run dev`
- `npm run build`: type check and build. Run it after every change.
- `npm run test:e2e`: browser tests against `dist/`, so build first. Once before: `npx playwright install chromium`

## Leave alone

- `node_modules/`, `dist/`, `test-results/`: generated.
- `package-lock.json`: written by npm, never by hand. Do not add a dependency or change a version without being asked.
- The application has no login. Do not publish or deploy it without being asked.

The steps to add a field, a rule, a colour or a page are in `README.md`, "Change it".

## Structure

- Only `src/api.ts` knows where the data comes from. Pages and components call its functions and never `fetch`.
- Search, filter, order and page live in the address (`src/memberQuery.ts`). Read them with `readQuery(params)` and change them with `navigate(membersAddress(…))`.
- Function components with controlled inputs. Forms use the hook `useIspaForm`: rules in `fields`, `form.item(name)` on `IFormItem`, `form.control(name)` on the field, and `setErrors` for what the server refused.
- A request gets an `AbortSignal`; an answer whose signal is aborted is dropped.
- A 422 answer becomes an `ApiError`, and its messages go to the fields.

## Conventions

- Look for an iSPA Element component before you write one. Lay out with Tailwind utilities, and colour only with the tokens (`bg-surface`, `text-ink-muted`, `border-border`), so that both themes work.
- Import components from `@ispa-tech/element-react/styled`, which brings their styles. Without `/styled` a component has none.
- `message` and `confirm` need their hosts `<IToast />` and `<IConfirm />`, which are in `src/App.tsx`.
- Every field has a label, every button in a row names its row (`aria-label`), and a state is never shown by colour alone.
- Keep it working at 390 px, with the keyboard, and in both themes. The browser tests check this with axe.
- Versions are exact. All `@ispa-tech/*` packages have the same number.

## Look up a component

Do not guess the names of props, and do not carry them over from another framework. The API of the installed version is in the project, also without a network:

- `node_modules/@ispa-tech/element-contracts/registry/react/select.json`: import line, props, slots, events and types in React
- `node_modules/@ispa-tech/element-contracts/components/select.md`: how the component behaves, in all frameworks
- `node_modules/@ispa-tech/element-contracts/registry/groups.json`: all components by group

Online: https://element.ispa.tech/llms.txt
