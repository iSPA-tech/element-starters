<x-layout title="Something went wrong">
    <x-ispa::result status="500" sub-title="The error was written to the log. Try again in a moment.">
        <x-slot:extra><x-ispa::button variant="primary" :href="route('members.index')">Go to the members</x-ispa::button></x-slot:extra>
    </x-ispa::result>
</x-layout>
