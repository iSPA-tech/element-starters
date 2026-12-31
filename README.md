# iSPA Element starters

Three small applications to begin with, built with [iSPA Element](https://element.ispa.tech). Each shows the same thing, the members of an invented cycling club, with a menu, a list with search, filter and pages, a form in a dialog, delete after a question, validation, loading, empty and error states, and a light and a dark theme. Each folder stands alone: copy one and change it.

| | [Vue](vue) | [React](react) | [Laravel Blade](laravel-blade) |
| --- | --- | --- | --- |
| Stack | Vue 3, TypeScript, Vite | React 19, TypeScript, Vite | Laravel 13, Blade, Alpine |
| Choose it when | You write a Vue application for the browser and have an API, or will have one | The same, with React | Laravel should draw the pages, and you want to store data from the first minute |
| Data | Invented, in the page. `src/api.ts` is the one file to replace | Invented, in the page. `src/api.ts` is the one file to replace | SQLite, with a migration and example data |
| Start | `npm ci`<br>`npm run dev` | `npm ci`<br>`npm run dev` | `composer install`<br>`composer setup`<br>`php artisan serve` |
| Picture | [![Vue starter](vue/docs/desktop.png)](vue) | [![React starter](react/docs/desktop.png)](react) | [![Laravel Blade starter](laravel-blade/docs/desktop.png)](laravel-blade) |

**None of them has a login or access control. Do not put one online as it is.**

## Take one folder

```sh
npx degit iSPA-tech/element-starters/vue my-app
cd my-app
npm ci
npm run dev
```

Write `react` or `laravel-blade` in place of `vue`; the README in the folder has its commands. `degit` copies the files without the history of this repository. Without it, clone the repository and copy the folder.

## Versions

Every version is exact, and the lock files are part of each folder. This is what was tested, and nothing else:

| | iSPA Element | Runs on | Browser |
| --- | --- | --- | --- |
| Vue | 2026.12.27 | Vue 3.5.48, Node.js 24.11 | Chromium |
| React | 2026.12.27 | React 19.3.1, Node.js 24.11 | Chromium |
| Laravel Blade | 2026.12.27 | Laravel 13.50, PHP 8.3, SQLite, Node.js 24.11 | Chromium |

The tests ran on macOS. Each folder has browser tests, also at 390 px, with the keyboard, and with axe in both themes.

## More

- [Documentation of iSPA Element](https://element.ispa.tech), with every component and [theming](https://element.ispa.tech/en/guides/theming.md)
- [The library on GitHub](https://github.com/iSPA-tech/ispa-element), also the place for a fault in a component
- [Contributing](CONTRIBUTING.md)

## License

[MIT](LICENSE). The packages that a starter installs have licenses of their own.
