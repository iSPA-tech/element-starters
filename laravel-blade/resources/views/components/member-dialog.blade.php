{{-- The dialog to add a member, or to edit one. A page opens it with `ispa-dialog-open` and the id `dialog-member-...`. --}}
@props(['member' => null, 'opener'])
@php
    $key = 'member-'.($member?->id ?? 'new');
    // The form of this dialog was refused by the server: it comes back open, with the typed values and the messages.
    $refused = old('_ispa_form') === $key;
    // The focus starts on the first field, or on the first one that was refused.
    $focus = ($refused ? collect(['name', 'email', 'group'])->first(fn (string $field) => $errors->has($field)) : null) ?? 'name';
    $groups = array_map(fn (string $group) => ['value' => $group, 'label' => $group], \App\Models\Member::GROUPS);
@endphp
<x-ispa::modal
    :id="'dialog-'.$key"
    :title="$member ? 'Edit member' : 'Add member'"
    :open="$refused"
    :opener="$opener"
    :footer="false"
    {{-- Cancel drops what was typed. After a refusal only a new page is without the messages. --}}
    x-on:ispa-cancel="{{ $refused ? 'location.reload()' : '$el.querySelector(\'form\').reset()' }}"
>
    <x-ispa::form :id="'form-'.$key" :action="$member ? route('members.update', $member) : route('members.store')" :method="$member ? 'put' : 'post'" :form-key="$key" layout="vertical" novalidate send-once>
        <x-ispa::form-item name="name" label="Name" :html-for="$key.'-name'" required>
            <x-ispa::input :id="$key.'-name'" name="name" :model-value="$member?->name" :autofocus="$focus === 'name'" />
        </x-ispa::form-item>
        <x-ispa::form-item name="email" label="Email" :html-for="$key.'-email'" required>
            <x-ispa::input :id="$key.'-email'" name="email" type="email" :model-value="$member?->email" :autofocus="$focus === 'email'" />
        </x-ispa::form-item>
        <x-ispa::form-item name="group" label="Group" :html-for="$key.'-group'" required>
            <x-ispa::select :id="$key.'-group'" name="group" :model-value="$member?->group ?? \App\Models\Member::GROUPS[0]" :options="$groups" />
        </x-ispa::form-item>
        <div class="flex justify-end gap-2">
            <x-ispa::button x-on:click="$dispatch('ispa-dialog-close', { id: 'dialog-{{ $key }}' }); {{ $refused ? 'location.reload()' : '$el.closest(\'form\').reset()' }}">Cancel</x-ispa::button>
            <x-ispa::button native-type="submit" variant="primary">Save</x-ispa::button>
        </div>
    </x-ispa::form>
</x-ispa::modal>
