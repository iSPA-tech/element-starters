{{-- Edit and Delete of one member. --}}
@props(['member'])
<span class="inline-flex gap-1">
    <x-ispa::button variant="text" :id="'edit-'.$member->id" :aria-label="'Edit '.$member->name" x-data x-on:click="$dispatch('ispa-dialog-open', { id: 'dialog-member-{{ $member->id }}' })">Edit</x-ispa::button>
    {{-- Without JavaScript the button deletes at once. --}}
    <x-ispa::form method="delete" :action="route('members.destroy', $member)" class="inline" send-once x-data="{ question: {{ Illuminate\Support\Js::from(['title' => 'Delete '.$member->name.'?', 'content' => 'This cannot be undone.', 'okText' => 'Delete', 'danger' => true]) }} }">
        <x-ispa::button variant="text" danger native-type="submit" :aria-label="'Delete '.$member->name" x-on:click.prevent="$ispaConfirm(question).then((yes) => yes && $root.requestSubmit())">Delete</x-ispa::button>
    </x-ispa::form>
</span>
