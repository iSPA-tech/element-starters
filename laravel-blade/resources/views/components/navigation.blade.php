{{-- The links of the sidebar and of the menu on a phone. Add a page here and in routes/web.php. --}}
<nav aria-label="Main" class="flex flex-col gap-1">
    @foreach (['members.index' => 'Members', 'groups.index' => 'Groups'] as $route => $label)
        <a href="{{ route($route) }}" @if (request()->routeIs($route)) aria-current="page" @endif
            class="rounded-md px-3 py-2 text-sm text-ink-muted hover:bg-surface-hover hover:text-ink aria-[current=page]:bg-primary-soft aria-[current=page]:font-semibold aria-[current=page]:text-primary-ink">{{ $label }}</a>
    @endforeach
</nav>
