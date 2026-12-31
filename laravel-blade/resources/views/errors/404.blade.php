<x-layout title="Page not found">
    <x-ispa::result status="404" sub-title="The address is wrong, or what was here has been deleted.">
        <x-slot:extra><x-ispa::button variant="primary" :href="route('members.index')">Go to the members</x-ispa::button></x-slot:extra>
    </x-ispa::result>
</x-layout>
