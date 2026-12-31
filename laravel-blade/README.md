# Laravel Blade starter

A small Laravel 13 application with [iSPA Element](https://element.ispa.tech) for Blade and Alpine: the members of an invented cycling club, with SQLite and no Livewire. Copy this folder and change it.

![The list of members on a wide screen](docs/desktop.png)

**There is no login and no permission check. Everyone who can open the page can change and delete everything. Do not put it online as it is.**

## What you need

| What | Version | Check with | Tested with |
| --- | --- | --- | --- |
| PHP, with the extensions `intl` and `pdo_sqlite` | 8.3 or newer | `php -v`, `php -m` | 8.3.36 |
| Composer | 2 | `composer -V` | 2.11.3 |
| Node.js, with npm | 22.12 or newer in version 22, or 24 and newer | `node -v`, `npm -v` | 24.11.1, npm 11.6.2 |

## Start

In this folder:

```sh
composer install
composer setup
php artisan serve
```

Open http://127.0.0.1:8000. The first file to edit is `resources/views/members/index.blade.php`.

`composer setup` creates what is missing: `.env` with its own key, the file `database/database.sqlite`, the tables and the example data. Then it installs the npm packages and builds the assets. You can run it again: it keeps your `.env` and your data.

## Commands

| Command | What it does |
| --- | --- |
| `composer install` | Installs exactly what `composer.lock` names |
| `composer setup` | Once: `.env`, database, example data, npm packages (`npm ci`), assets |
| `php artisan serve` | Starts the application |
| `npm run dev` | Rebuilds styles and scripts while you edit. Run it beside `php artisan serve` |
| `npm run build` | Builds the assets once. Needed after a change of a class, a style or a script when `npm run dev` is not running |
| `composer test` | PHP tests, in a database in memory |
| `npx playwright install chromium` | Once, before the first browser test |
| `npm run test:e2e` | Browser tests, after `composer setup`. They use port 4473 (`PORT=5000 npm run test:e2e` for another one) and their own `database/e2e.sqlite` |
| `npm run screenshots` | Takes the pictures in `docs/` again |
| `composer reset-database` | **Deletes all data** and fills in the example data again |

## Where things are

| File | What it holds |
| --- | --- |
| `routes/web.php` | The addresses |
| `app/Http/Controllers/MemberController.php` | List with search, filter and pages; add, edit, delete |
| `app/Http/Controllers/GroupController.php` | The second page. Its forms are sent with `fetch` and get JSON; `$ispaErrors` shows a refusal (422) at the field |
| `app/Http/Requests/MemberRequest.php` | The rules and messages of the member form |
| `app/Models`, `database/migrations`, `database/seeders` | Models, tables, invented data |
| `resources/views/components/layout.blade.php` | The shell: sidebar, menu on a phone, heading, theme switch, toasts |
| `resources/views/components/navigation.blade.php` | The links of the menu |
| `resources/views/members/index.blade.php` | The list: table, which a phone shows as labels and values, and empty states |
| `resources/views/components/member-dialog.blade.php` | The dialog to add and to edit |
| `resources/views/components/member-actions.blade.php` | Edit, and Delete with its question |
| `resources/views/groups/index.blade.php` | Several forms with the same field name on one page |
| `resources/views/errors` | Pages for 404, 419 and 500 |
| `resources/js/app.js`, `resources/css/app.css` | Alpine and Tailwind with iSPA Element |
| `tests/Feature`, `e2e/smoke.spec.js` | PHP tests and browser tests |

To see the states: search for `zzz` (no match), open `/members?fail=1` (the database does not answer, only with `APP_ENV=local`) or `/nowhere` (404). The 500 page appears with `APP_DEBUG=false`; with `true` Laravel shows its error report instead.

## Change it

### Add a field, for example a telephone number

1. `php artisan make:migration add_phone_to_members`, add `$table->string('phone', 20)->nullable();` in `up()` (and `dropColumn` in `down()`), then `php artisan migrate`. This keeps your data; do not edit a migration that has already run.
2. `app/Models/Member.php`: add `phone` to `$fillable`. Without it the value is dropped without a message.
3. `app/Http/Requests/MemberRequest.php`: add its rules (next section). A field without a rule is not saved.
4. `resources/views/components/member-dialog.blade.php`: add an `<x-ispa::form-item name="phone" ...>` with an input, and `'phone'` to the list from which `$focus` is chosen.
5. `resources/views/members/index.blade.php`: add a column (`'dataIndex' => 'phone'`). On a phone it becomes one more line of each member.
6. If the example data should have one, `database/seeders/DatabaseSeeder.php`. Add a test in `tests/Feature/MemberTest.php`.
7. `npm run build`, `composer test`, `npm run test:e2e`.

### Add a validation rule

In `MemberRequest`, in `rules()` and in `messages()`. The server checks, so there is nothing to repeat in the browser:

```php
'phone' => ['nullable', 'string', 'max:20', 'regex:/^\+?[0-9 ]{6,20}$/'],
```

```php
'phone.*' => 'Enter a telephone number.',
```

### Change the colours

Add this at the end of `resources/css/app.css`. It replaces the brand ladder, so buttons, links, the focus ring, the current menu entry and the page numbers change together, in both themes. Write any other colour of Tailwind for `violet`; its 700 has to carry white text, and the axe tests of both themes report a pair that is too faint.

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

Run `npm run build` afterwards.

The switch in the header stores light or dark in the browser; before the first press the setting of the system counts. The colours are used as Tailwind classes such as `bg-surface`, `text-ink-muted` and `border-border`. They change with the theme, so a view needs no `dark:`. The name of the application is `APP_NAME` in `.env`.

### Add a page

1. A route in `routes/web.php`, for a page without data `Route::view('/events', 'events.index')->name('events.index');`
2. A view in `resources/views` that starts with `<x-layout title="Events">`.
3. A line in `resources/views/components/navigation.blade.php`, with the name of the route.

## Use another database

Set the connection in `.env`, for example:

```ini
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=club
DB_USERNAME=club
DB_PASSWORD=
```

Then run `php artisan migrate --seed`. The code uses only Eloquent, but it was tested with SQLite only.

## When something does not work

| What you see | What to do |
| --- | --- |
| `Vite manifest not found at: .../public/build/manifest.json` | The assets are not built: `npm install`, then `npm run build` |
| A plain `Internal Server Error`, and `storage/logs/laravel.log` says `No application encryption key has been specified.` | `.env` is missing or has no key. Run `composer setup`; if `.env` exists, run `php artisan key:generate` |
| `php artisan migrate` warns `APPLICATION IN PRODUCTION` | `.env` is missing. Answer no, then run `composer setup` |
| `The members did not load.` with `no such table: groups` | The tables are missing: `php artisan migrate --seed` |
| `The members did not load.` with `Database file at path [...] does not exist` | Run `composer setup` |
| `composer install` says `Your lock file does not contain a compatible set of packages` and `requires php ^8.3` | PHP is older than 8.3. Check `php -v`; the terminal may find another PHP than your web server |
| `composer install` names `ext-intl` | Install or turn on the PHP extension `intl`; `php --ini` shows which file PHP reads |
| `could not find driver` | The PHP extension `pdo_sqlite` is missing |
| `npm warn EBADENGINE Unsupported engine` | Node.js is outside the range above; check `node -v` |
| `Failed to listen on 127.0.0.1:8000 (reason: Address already in use)` | Another program uses the port. Laravel tries the next ones by itself; open the address that it prints, or choose one with `--port=8080` |
| A new Tailwind class has no effect | Run `npm run build`, or keep `npm run dev` running |
| The page has no styles after `npm run dev` was killed | Delete the file `public/hot` |
| `Executable doesn't exist at ...` in the browser tests | `npx playwright install chromium` |
| `http://127.0.0.1:4473/members is already used` in the browser tests | `PORT=5000 npm run test:e2e` |

## Raise the iSPA Element version

The Composer package and the two npm packages belong together: the same number, pinned exactly. Read the [release notes](https://github.com/iSPA-tech/ispa-element/releases), then replace `VERSION`:

```sh
composer require ispa-tech/element-blade:VERSION
npm install --save-exact @ispa-tech/element-alpine@VERSION @ispa-tech/element-tokens@VERSION
php artisan view:clear
npm run build
composer test && npm run test:e2e
```

Commit both lock files. A new year needs the number written anew in `composer.json` and `package.json`.

A range does not take you into a new year: `^2026.12.28` accepts later releases of 2026 and none of 2027. The starter pins exact numbers, so nothing moves until you move it.

A copy of this folder has no tie to this repository. A later state of the starter is a new copy, which you compare with yours.

## Before you go online

1. Add a login, and put the routes of `routes/web.php` behind the `auth` middleware.
2. Decide who may do what: `MemberRequest::authorize()` and `GroupController` let everyone in, and `destroy()` asks nobody.
3. Set `APP_ENV=production`, `APP_DEBUG=false` and `APP_URL` in the `.env` of the server, with a key of its own. Serve over HTTPS and set `SESSION_SECURE_COOKIE=true`.
4. Point the web server at `public/`, never at this folder, and let it write to `storage/` and `bootstrap/cache/`.
5. Do not seed the example data: run `php artisan migrate --force` without `--seed`, and add your own groups.
6. Plan backups of the database and a limit for the number of requests.

## Known limits

- The dialogs, the menu on a phone, the theme switch and the question before a delete need JavaScript. Without it the Delete button deletes at once.
- Each row brings its own edit dialog. For pages much longer than eight rows, load the form when it is asked for.
- `send-once` stops a double click. It does not replace a check on the server where a duplicate does harm.
- After a save the page loads again, and the focus goes to the heading and not back to the row.
- Groups can be changed but not added or deleted. The texts are in English, in the views and the controllers.
- Tested in Chromium, with `php artisan serve`. Not tested with a screen reader, in Firefox or in Safari.

![The list on a phone](docs/mobile.png)
