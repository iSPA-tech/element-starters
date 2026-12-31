<x-layout title="Members">
    <div class="flex flex-wrap items-center justify-between gap-3">
        <h1 tabindex="-1" class="text-xl font-semibold" @if (session('status')) autofocus @endif>Members</h1>
        <x-ispa::button id="add-member" variant="primary" x-data x-on:click="$dispatch('ispa-dialog-open', { id: 'dialog-member-new' })">Add member</x-ispa::button>
    </div>

    <form method="get" action="{{ route('members.index') }}" role="search" class="mt-4 flex gap-2">
        <x-ispa::input name="q" class="min-w-0 flex-1" aria-label="Search members" placeholder="Name or email" :model-value="$search" />
        <x-ispa::button native-type="submit">Search</x-ispa::button>
    </form>

    @if (! $members)
        <x-ispa::alert variant="danger" message="The members did not load." class="mt-4">
            <x-slot:action><x-ispa::button :href="route('members.index', array_filter(['q' => $search]))">Retry</x-ispa::button></x-slot:action>
        </x-ispa::alert>
    @else
        @if ($members->isEmpty())
            <div class="mt-6">
                <x-ispa::empty :title="$search !== '' ? 'No match' : 'No members yet'" :description="$search !== '' ? 'No member matches “'.$search.'”.' : 'Add the first member.'">
                    <x-slot:action>
                        @if ($search !== '')
                            <x-ispa::button :href="route('members.index')">Clear search</x-ispa::button>
                        @else
                            <x-ispa::button variant="primary" x-data x-on:click="$dispatch('ispa-dialog-open', { id: 'dialog-member-new' })">Add member</x-ispa::button>
                        @endif
                    </x-slot:action>
                </x-ispa::empty>
            </div>
        @else
            {{-- A table on a wide screen, cards on a phone. `display: none` hides the other one from everybody. --}}
            {{-- The table takes an array of records, not the paginator itself. --}}
            <x-ispa::table class="mt-4 max-md:hidden" row-key="id" size="middle" :pagination="false" :data-source="$members->items()" :columns="[
                ['title' => 'Name', 'dataIndex' => 'name'],
                ['title' => 'Email', 'dataIndex' => 'email'],
                ['title' => 'Group', 'dataIndex' => 'group'],
                ['title' => 'Actions', 'key' => 'actions', 'align' => 'right'],
            ]">
                @ispaCell('actions')
                    <x-member-actions :member="$record" />
                @endIspaCell
            </x-ispa::table>
            <ul role="list" class="mt-4 flex flex-col gap-3 md:hidden">
                @foreach ($members as $member)
                    <li class="rounded-lg border border-border bg-surface p-4">
                        <p class="font-semibold wrap-anywhere">{{ $member->name }}</p>
                        <p class="text-sm text-ink-muted wrap-anywhere">{{ $member->email }}</p>
                        <p class="text-sm text-ink-muted">{{ $member->group }}</p>
                        <div class="mt-3"><x-member-actions :member="$member" prefix="card-" /></div>
                    </li>
                @endforeach
            </ul>
        @endif

        @if ($members->total() > $members->perPage())
            <x-ispa::pagination class="mt-4" :model-value="$members->currentPage()" :page-size="$members->perPage()" :total="$members->total()" :show-size-changer="false" />
        @endif
        <p role="status" class="mt-2 text-sm text-ink-muted">{{ $members->total() }} members, page {{ $members->currentPage() }} of {{ $members->lastPage() }}</p>

        @foreach ($members as $member)
            <x-member-dialog :member="$member" :opener="'edit-'.$member->id" />
        @endforeach
    @endif

    <x-member-dialog opener="add-member" />
</x-layout>
