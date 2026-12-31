<x-layout title="Groups">
    @if ($groups->isEmpty())
        <x-ispa::empty class="mt-10" title="No groups yet" description="Run “php artisan db:seed” to add the example data." />
    @endif

    <ul role="list" class="mt-4 grid gap-4 md:grid-cols-3">
        @foreach ($groups as $group)
            <li class="rounded-lg border border-border bg-surface p-4">
                <h2 class="font-semibold">{{ $group->name }}</h2>
                <p class="mt-1 text-sm">
                    <a class="text-primary-ink underline underline-offset-2" href="{{ route('members.index', ['group' => $group->id]) }}">{{ $group->members_count }} {{ Str::plural('member', $group->members_count) }}<span class="sr-only"> of {{ $group->name }}</span></a>
                </p>
                {{-- Sent with `fetch` (see resources/js/app.js): the page stays, and a 422 is shown at the field. `ispa-send-wait` holds the form until the answer is there. --}}
                <x-ispa::form class="mt-4" method="put" :action="route('groups.update', $group)" :form-key="'group-'.$group->id" layout="vertical" novalidate send-once
                    x-data="jsonForm" x-on:submit.prevent="$dispatch('ispa-send-wait', save($el))">
                    <x-ispa::form-item name="meeting_point" label="Meeting point" required class="mb-0!">
                        <x-ispa::input :id="'meeting-point-'.$group->id" name="meeting_point" :model-value="$group->meeting_point" autocomplete="off" required
                            x-bind:aria-invalid="errors.meeting_point ? 'true' : null" x-bind:aria-describedby="errors.meeting_point ? 'meeting-point-error-{{ $group->id }}' : null" />
                    </x-ispa::form-item>
                    <p id="meeting-point-error-{{ $group->id }}" role="alert" x-text="errors.meeting_point?.[0]" class="mt-1 text-xs text-danger-ink"></p>
                    <x-ispa::button class="mt-3" native-type="submit" :aria-label="'Save '.$group->name">Save</x-ispa::button>
                </x-ispa::form>
            </li>
        @endforeach
    </ul>
</x-layout>
