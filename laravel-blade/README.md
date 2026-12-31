# Club members starter: Laravel 13 and Blade

A small list of the members of an invented cycling club, built with Laravel 13, SQLite and [iSPA Element](https://element.ispa.tech) 2026.12.25 for Blade and Alpine. No Livewire. Copy this folder and change it.

It has: a layout with navigation, a list with search and pages of eight, adding and editing in a dialog, deleting after a question, loading, empty and error states with Retry, validation by a form request (shown at the fields), a light and dark theme, a layout from 360 px wide, and keyboard use.

**It has no login and no access control. Do not put it online as it is.**

## Requirements

PHP 8.3 or newer with the SQLite extension, Composer, and Node.js 22.12 or newer (or 24) with npm. The browser tests also need Chromium, which Playwright installs.

## Start

```sh
composer install
composer setup
php artisan serve
```

Open http://127.0.0.1:8000. `composer setup` creates `.env` and the SQLite file, sets the key, **empties the database and fills it with invented members**, installs the npm packages and builds the assets. Do not run it on data you want to keep.

To see the error state, open `/members?fail=1`. This works only with `APP_ENV=local`.

While you change views or styles, run `npm run dev` beside `php artisan serve`.

```sh
npx playwright install chromium    # once
npm run test:e2e                   # 12 browser tests, after composer setup
```

The tests use port 4473 (set `PORT` for another one) and their own database, `database/e2e.sqlite`.

## Where things are

| File | What it holds |
| --- | --- |
| `routes/web.php` | The routes |
| `app/Http/Controllers/MemberController.php` | List, search, pages, save and delete |
| `app/Http/Requests/MemberRequest.php` | Rules and messages for add and edit |
| `app/Models/Member.php` | The model, the groups and the page size |
| `database/migrations`, `database/seeders` | Table and invented data |
| `resources/views/components/layout.blade.php` | Header, navigation, theme switch, toasts, loading bar |
| `resources/views/members/index.blade.php` | The list and its states |
| `resources/views/components/member-dialog.blade.php` | Add and edit |
| `resources/views/components/member-actions.blade.php` | Edit and Delete buttons |
| `resources/css/app.css`, `resources/js/app.js` | Tailwind with the package scan, and Alpine with the plugin |
| `e2e/smoke.spec.js` | Browser tests |

## Connect another backend

The controller is the only place that reads and writes members. To use another database, set the `DB_*` values in `.env` and run `php artisan migrate`. To read from an API instead, replace the queries in the controller, give the view a Laravel paginator, and turn a refused answer into `ValidationException::withMessages([...])`, so that the messages appear at their fields.

Before this goes online, add a login and a permission check (`MemberRequest::authorize()` allows everyone), and set `APP_ENV=production` and `APP_DEBUG=false`.

## Raise the iSPA Element version

Raise the Composer package and the three npm packages together, to the same exact version:

```sh
composer require ispa-tech/element-blade:VERSION
npm install --save-exact @ispa-tech/element-alpine@VERSION @ispa-tech/element-core@VERSION @ispa-tech/element-tokens@VERSION
npm run build && npm run test:e2e
```

Read the release notes before you raise the version.

## Dependencies

Element versions are exact; `composer.lock` and `package-lock.json` record the rest.

| Package | Used for |
| --- | --- |
| `laravel/framework` | Application |
| `ispa-tech/element-blade` | Blade components |
| `@ispa-tech/element-alpine`, `alpinejs` | Behaviour of the components |
| `@ispa-tech/element-core` | Used by the Alpine package, pinned with it |
| `@ispa-tech/element-tokens` | Colors and other design tokens |
| `vite`, `laravel-vite-plugin`, `tailwindcss`, `@tailwindcss/vite` | Assets |
| `@playwright/test`, `@axe-core/playwright` | Browser tests |

## Limits

- No login, no permissions. CSRF protection is Laravel's and stays on.
- Dialogs, the delete question and the theme switch need JavaScript. Without it the Delete button deletes at once.
- Each row has its own edit dialog in the page. For long pages, load the form when it is asked for instead.
- After a save the page loads again, and the focus goes to the heading, not back to the row.
- The texts are in English and are written in the views and the form request.
- Tested in Chromium only, with `php artisan serve` and SQLite. Not tested with a screen reader, in Firefox or in Safari.
