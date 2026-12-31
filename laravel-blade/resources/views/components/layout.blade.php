{{-- The shell of every page: sidebar, menu of a phone, heading, theme switch, toasts. The slot `actions` stands beside the heading. --}}
@props(['title'])
<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>{{ $title }} - {{ config('app.name') }}</title>
    <link rel="icon" href="data:,">
    {{-- Sets the stored theme before the first paint, so a dark page does not flash white. --}}
    <x-ispa::theme-head />
    @vite(['resources/css/app.css', 'resources/js/app.js'])
</head>
<body class="bg-bg text-ink antialiased lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
    <a href="#content" class="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-surface focus:px-3 focus:py-2">Skip to content</a>

    <aside aria-label="Sidebar" class="sticky top-0 hidden h-dvh flex-col gap-4 overflow-y-auto border-r border-border bg-surface p-4 lg:flex">
        <p class="px-3 py-1 font-semibold">{{ config('app.name') }}</p>
        <x-navigation />
    </aside>

    <div class="min-w-0">
        <header class="flex h-14 items-center gap-3 border-b border-border bg-surface px-4 lg:px-8">
            <x-ispa::button class="lg:hidden" aria-label="Open menu" x-data x-on:click="$dispatch('ispa-dialog-open', { id: 'menu' })">
                <svg class="size-4" viewBox="0 0 16 16" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M2 4h12M2 8h12M2 12h12" /></svg>
            </x-ispa::button>
            <p class="min-w-0 truncate font-semibold lg:hidden">{{ config('app.name') }}</p>
            <x-ispa::theme-switch variant="toggle" class="ml-auto shrink-0" />
        </header>

        <main id="content" tabindex="-1" class="mx-auto max-w-5xl px-4 py-6 outline-none lg:px-8">
            <div class="flex flex-wrap items-center justify-between gap-3">
                {{-- A save loads the page again: the focus then starts here and not at the top of the page. --}}
                <h1 tabindex="-1" class="text-xl font-semibold" @if (session('status')) autofocus @endif>{{ $title }}</h1>
                {{ $actions ?? '' }}
            </div>
            {{ $slot }}
        </main>
    </div>

    <x-ispa::drawer id="menu" title="Menu" placement="left" :width="280"><x-navigation /></x-ispa::drawer>

    {{-- Every search, page and save loads a page: this says so while the next one is on its way. --}}
    <div x-data="{ loading: false }" x-on:beforeunload.window="loading = true" x-on:pageshow.window="loading = false">
        <p role="status" x-cloak x-show="loading" class="fixed inset-x-0 top-0 z-50 bg-primary py-1 text-center text-sm text-on-primary">Loading…</p>
    </div>

    <x-ispa::strings />
    <x-ispa::toast />
    @if (session('status'))
        <div x-data x-init="$ispaToast.success(@js(session('status')))"></div>
    @endif
</body>
</html>
