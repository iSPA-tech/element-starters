<x-layout title="Members">
    <x-ispa::alert variant="danger" message="The members did not load." class="mt-4">
        <x-slot:action><x-ispa::button :href="request()->fullUrlWithoutQuery('fail')">Retry</x-ispa::button></x-slot:action>
    </x-ispa::alert>
</x-layout>
