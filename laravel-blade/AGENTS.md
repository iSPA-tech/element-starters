# Notes for coding agents

Laravel 13, Blade, Alpine and Tailwind CSS 4 with iSPA Element 2026.12.28. No Livewire, no login.

## Commands

- First time: `composer install`, `composer setup`. Start: `php artisan serve`.
- After a change of PHP or a view: `composer test`. After a change of a view, a style or a script: `npm run build`, then `npm run test:e2e`.
- `composer reset-database` deletes all data. Do not run it without being asked.

## Leave alone

- `vendor/`, `node_modules/`, `public/build/`, `storage/`, `test-results/`: generated.
- `.env` and `database/*.sqlite` hold the key and the data of the developer.
- Migrations that have run: add a new one. Lock files: written by the tools. Do not add a dependency or change a version without being asked.
- The application has no login. Do not publish or deploy it without being asked.

The steps to add a field, a rule, a colour or a page are in `README.md`, "Change it".

## Structure

Route (`routes/web.php`), controller (`app/Http/Controllers`), form request for the rules (`app/Http/Requests`), model (`app/Models`), view (`resources/views`). The shell is `resources/views/components/layout.blade.php`. README.md lists every file.

## Conventions

- Use a component of iSPA Element (`<x-ispa::button>`) before you write markup of your own. For layout use plain Tailwind utilities with the colour tokens (`bg-surface`, `text-ink-muted`, `border-border`), not fixed colours and not `dark:`.
- The server validates. A normal form redirects back with the input and the errors; do not build a second set of rules in JavaScript.
- Give each form a `form-key` when several forms of a page have the same field names, and `send-once` when it writes. Fields have to stand inside `<x-ispa::form>` in the same view.
- Ask before a delete with `$ispaConfirm({ title, content, okText, danger: true })`. The element has to be inside an `x-data`.
- Do not put `x-on:ispa-dialog-open.window` on `<x-ispa::modal>` or `<x-ispa::drawer>`: it replaces the listener of the component, and the dialog does not open.
- The table has `stack`: on a phone the same cells stand as labels and values. Do not draw a second list for a phone.
- A form that is sent with `fetch` shows a 422 with `$ispaErrors` (`resources/js/app.js`).
- Example data is invented and uses `example.org`. Every change of behaviour gets a test in `tests/Feature`.

## Look up a component

Do not guess props: names differ between Vue, React and Blade. In this folder, without a network:

- `vendor/ispa-tech/element-blade/resources/views/components/<name>.blade.php`: the comment at the top and `@props` are the reference.
- `vendor/ispa-tech/element-blade/README.md` and `docs/forms.md`: layout, confirm, tables from Eloquent, forms.
- `node_modules/@ispa-tech/element-tokens/README.md`: the names of the colours.

Online: https://element.ispa.tech/llms.txt is the index. One component: `https://element.ispa.tech/api/components/<name>/blade.json`. It describes the newest release; compare its `version` with `composer.json`.
