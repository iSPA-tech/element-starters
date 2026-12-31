{{-- The dialog to add a member, or to edit one. A button opens it with `ispa-dialog-open` and the id `dialog-member-...`. --}}
@props(['groups', 'member' => null, 'opener'])
@php
    // Every dialog of the page has the same field names. The key keeps their messages and typed values apart.
    $key = 'member-'.($member?->id ?? 'new');
    // The server refused the form of this dialog: it comes back open, with the typed values and the messages.
    $refused = \IspaTech\Element\Blade\Support::refused($key);
    // The focus starts on the first field, or on the first one that was refused.
    $focus = ($refused ? collect(['name', 'email', 'group_id'])->first(fn (string $field) => $errors->has($field)) : null) ?? 'name';
    $options = $groups->map(fn ($group) => ['value' => $group->id, 'label' => $group->name])->all();
@endphp
<x-ispa::modal
    :id="'dialog-'.$key"
    :title="$member ? 'Edit member' : 'Add member'"
    :open="$refused"
    :opener="$opener"
    :ok-form="'form-'.$key"
    ok-text="Save"
    {{-- Cancel drops what was typed. After a refusal only a new page is without the messages. --}}
    x-on:ispa-cancel="{{ $refused ? 'location.reload()' : '$el.querySelector(\'form\').reset()' }}"
>
    {{-- `novalidate`: the server checks, so that there is one set of rules and messages. --}}
    <x-ispa::form :id="'form-'.$key" :action="$member ? route('members.update', $member) : route('members.store')" :method="$member ? 'put' : 'post'" :form-key="$key" layout="vertical" novalidate send-once>
        <x-ispa::form-item name="name" label="Name" required>
            <x-ispa::input :id="$key.'-name'" name="name" :model-value="$member?->name" autocomplete="off" required :autofocus="$focus === 'name'" />
        </x-ispa::form-item>
        <x-ispa::form-item name="email" label="Email" required>
            <x-ispa::input :id="$key.'-email'" name="email" type="email" :model-value="$member?->email" autocomplete="off" required :autofocus="$focus === 'email'" />
        </x-ispa::form-item>
        <x-ispa::form-item name="group_id" label="Group" required>
            <x-ispa::select :id="$key.'-group'" name="group_id" :model-value="$member?->group_id ?? $groups->first()?->id" :options="$options" required :autofocus="$focus === 'group_id'" />
        </x-ispa::form-item>
    </x-ispa::form>
</x-ispa::modal>
