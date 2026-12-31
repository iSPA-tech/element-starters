@php
    $filtered = $search !== '' || $groupId;
    $groupOptions = $groups->map(fn ($group) => ['value' => $group->id, 'label' => $group->name])->prepend(['value' => '', 'label' => 'All groups'])->all();
@endphp
<x-layout title="Members">
    <x-slot:actions>
        <x-ispa::button id="add-member" variant="primary" x-data x-on:click="$dispatch('ispa-dialog-open', { id: 'dialog-member-new' })">Add member</x-ispa::button>
    </x-slot:actions>

    <form method="get" action="{{ route('members.index') }}" role="search" class="mt-4 flex flex-wrap gap-2">
        <x-ispa::input name="q" class="min-w-0 basis-full sm:flex-1 sm:basis-0" aria-label="Search members" placeholder="Name or email" :model-value="$search" />
        <x-ispa::select name="group" class="flex-1 sm:w-40 sm:flex-none" aria-label="Group" :model-value="$groupId ?? ''" :options="$groupOptions" />
        <x-ispa::button native-type="submit">Search</x-ispa::button>
        @if ($filtered && $members->isNotEmpty())
            <x-ispa::button variant="text" :href="route('members.index')">Clear</x-ispa::button>
        @endif
    </form>

    @if ($members->isEmpty())
        <div class="mt-10">
            @if ($filtered)
                <x-ispa::empty title="No match" description="No member fits this search.">
                    <x-slot:action><x-ispa::button :href="route('members.index')">Clear search</x-ispa::button></x-slot:action>
                </x-ispa::empty>
            @else
                <x-ispa::empty title="No members yet" description="Add the first one with the button at the top." />
            @endif
        </div>
    @else
        {{-- The paginator goes in as it is. Its page numbers stand below. --}}
        <x-ispa::table class="mt-4" stack caption="Members" row-key="id" size="middle" :data-source="$members" :pagination="false" :columns="[
            ['title' => 'Name', 'dataIndex' => 'name'],
            ['title' => 'Email', 'dataIndex' => 'email'],
            ['title' => 'Group', 'dataIndex' => ['group', 'name']],
            ['title' => 'Actions', 'key' => 'actions', 'align' => 'right', 'label' => false],
        ]">
            @ispaCell('actions')
                <x-member-actions :member="$record" />
            @endIspaCell
        </x-ispa::table>

        <div class="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p role="status" class="text-sm text-ink-muted">{{ $members->total() }} {{ Str::plural('member', $members->total()) }}, page {{ $members->currentPage() }} of {{ $members->lastPage() }}</p>
            @if ($members->hasPages())
                {{-- The links keep the search and the group of the address. --}}
                <x-ispa::pagination :model-value="$members->currentPage()" :page-size="$members->perPage()" :total="$members->total()" :show-size-changer="false" />
            @endif
        </div>

        @foreach ($members as $member)
            <x-member-dialog :$member :$groups :opener="'edit-'.$member->id" />
        @endforeach
    @endif

    <x-member-dialog :$groups opener="add-member" />
</x-layout>
