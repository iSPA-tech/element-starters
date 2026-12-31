{{-- Edit and Delete of one member. They stand in the table and again on the card of a phone. --}}
@props(['member', 'prefix' => ''])
<span class="inline-flex gap-2">
    <x-ispa::button :id="$prefix.'edit-'.$member->id" :aria-label="'Edit '.$member->name" x-data x-on:click="$dispatch('ispa-dialog-open', { id: 'dialog-member-{{ $member->id }}' })">Edit</x-ispa::button>
    <x-ispa::form method="delete" :action="route('members.destroy', $member)" class="inline">
        {{-- `$ispaConfirm` starts on OK. A delete should start on Cancel, so the focus is moved there. Without JavaScript the button deletes at once. --}}
        <x-ispa::button danger native-type="submit" :aria-label="'Delete '.$member->name" x-data="{ name: {{ Illuminate\Support\Js::from($member->name) }} }" x-on:click.prevent="
            const form = $el.closest('form')
            $ispaConfirm({ title: `Delete ${name}?`, content: 'This cannot be undone.', okText: 'Delete', danger: true }).then((yes) => yes && form.requestSubmit())
            document.querySelector('dialog[role=alertdialog][open] [data-part=cancel]')?.focus()
        ">Delete</x-ispa::button>
    </x-ispa::form>
</span>
