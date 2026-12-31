@props(['title'])
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>{{ $title }} - Riverside Cycling Club</title>
    <link rel="icon" href="data:,">
    <x-ispa::theme-head />
    @vite(['resources/css/app.css', 'resources/js/app.js'])
</head>
<body class="bg-bg text-ink antialiased">
    <header class="border-b border-border bg-surface">
        <div class="mx-auto flex max-w-4xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
            <p class="font-semibold">Riverside Cycling Club</p>
            <nav aria-label="Main" class="order-last flex w-full gap-1 sm:order-none sm:w-auto">
                @foreach (['members.index' => 'Members', 'about' => 'About'] as $route => $label)
                    <a href="{{ route($route) }}" @if (request()->routeIs($route)) aria-current="page" @endif
                        class="rounded-md px-3 py-2 text-sm text-ink-muted hover:bg-surface-hover aria-[current=page]:bg-surface-hover aria-[current=page]:font-semibold aria-[current=page]:text-ink">{{ $label }}</a>
                @endforeach
            </nav>
            <div class="ml-auto"><x-ispa::theme-switch variant="toggle" /></div>
        </div>
    </header>

    {{-- Every search, page and save loads a page: this says so while the next one is on its way. --}}
    <div x-data="{ loading: false }" x-on:beforeunload.window="loading = true" x-on:pageshow.window="loading = false">
        <p role="status" x-cloak x-show="loading" class="fixed inset-x-0 top-0 z-50 bg-primary py-1 text-center text-sm text-on-primary">Loading…</p>
    </div>

    <main class="mx-auto max-w-4xl px-4 py-6">{{ $slot }}</main>

    <x-ispa::strings />
    <x-ispa::toast />
    @if (session('status'))
        <div x-data x-init="$ispaToast.success(@js(session('status')))"></div>
    @endif
</body>
</html>
