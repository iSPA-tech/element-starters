# iSPA Element starters

**None of these has a login or access control. Do not put one online as it is.**

Three small applications to begin with, built with [iSPA Element](https://element.ispa.tech). Each shows the same thing, the members of an invented cycling club, with a menu, a list with search, filter and pages, a form in a dialog, delete after a question, validation, loading, empty and error states, and a light and a dark theme. Each folder stands alone: copy one and change it.

| | [Vue](vue) | [React](react) | [Laravel Blade](laravel-blade) |
| --- | --- | --- | --- |
| Stack | Vue 3, TypeScript, Vite | React 19, TypeScript, Vite | Laravel 13, Blade, Alpine |
| Choose it when | You write a Vue application for the browser and have an API, or will have one | The same, with React | Laravel should draw the pages, and you want to store data from the first minute |
| Data | Invented, in the page. `src/api.ts` is the one file to replace | Invented, in the page. `src/api.ts` is the one file to replace | SQLite, with a migration and example data |
| Start | `npm ci`<br>`npm run dev` | `npm ci`<br>`npm run dev` | `composer install`<br>`composer setup`<br>`php artisan serve` |
| Picture | [![Vue starter](vue/docs/desktop.png)](vue) | [![React starter](react/docs/desktop.png)](react) | [![Laravel Blade starter](laravel-blade/docs/desktop.png)](laravel-blade) |

## What you need

| For | Version | Check with |
| --- | --- | --- |
| All three: Node.js with npm | 22.12 or newer in version 22, or 24 and newer (tested: 24.11.1, npm 11.6.2) | `node -v`, `npm -v` |
| Laravel Blade: PHP with `intl` and `pdo_sqlite` | 8.3 or newer (tested: 8.3.36) | `php -v`, `php -m` |
| Laravel Blade: Composer | 2 (tested: 2.11.3) | `composer -V` |

## Quick start

```sh
npx degit iSPA-tech/element-starters/vue my-app
cd my-app
npm ci
npm run dev
```

Write `react` or `laravel-blade` in place of `vue`. In `laravel-blade` the lines after `cd` are `composer install`, `composer setup` and `php artisan serve`. `degit` copies the files without the history of this repository; without it, `git clone https://github.com/iSPA-tech/element-starters` and copy the folder.

| Step | Vue and React | Laravel Blade |
| --- | --- | --- |
| Install | `npm ci` | `composer install`, `composer setup` |
| Develop | `npm run dev` | `php artisan serve`, with `npm run dev` beside it |
| Build | `npm run build` | `npm run build` |
| Test | `npm run test:e2e`, after `npm run build` | `composer test`, `npm run test:e2e` |

Before the first browser test: `npx playwright install chromium`. The README of each folder has a part "Change it" (a field, a rule, the colours, a page), the mistakes that happen, and how to move to a later version.

## Versions

Every version is exact, and the lock files are part of each folder. This is what was tested, and nothing else:

| | iSPA Element | Runs on | Browser |
| --- | --- | --- | --- |
| Vue | 2026.12.28 | Vue 3.5.48, Node.js 24.11 | Chromium |
| React | 2026.12.28 | React 19.3.1, Node.js 24.11 | Chromium |
| Laravel Blade | 2026.12.28 | Laravel 13.50, PHP 8.3, SQLite, Node.js 24.11 | Chromium |

The tests ran on macOS; a workflow in `.github` runs them on Ubuntu. Each folder has browser tests, also at 390 px, with the keyboard, and with axe in both themes.

A range such as `^2026.12.28` accepts no release of 2027. The starters pin exact numbers; their READMEs say how to raise them.

## More

- [Documentation of iSPA Element](https://element.ispa.tech), with every component and [theming](https://element.ispa.tech/en/guides/theming.md)
- [The library on GitHub](https://github.com/iSPA-tech/ispa-element), also the place for a fault in a component
- [Contributing](CONTRIBUTING.md)

## License

[MIT](LICENSE). The packages that a starter installs have licenses of their own.
