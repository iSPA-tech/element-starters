<?php

namespace Database\Seeders;

use App\Models\Group;
use App\Models\Member;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class DatabaseSeeder extends Seeder
{
    /** Invented groups and people. A database that has groups is left as it is, so `composer setup` can run again. */
    public function run(): void
    {
        if (Group::exists()) {
            $this->command?->info('The database already has data: nothing was added.');

            return;
        }

        DB::transaction(function () {
            $groups = collect(['Road' => 'Old bridge, 8:00', 'Trail' => 'Forest car park, 9:30', 'Family' => 'Town hall, 10:00'])
                ->map(fn (string $place, string $name) => Group::create(['name' => $name, 'meeting_point' => $place]))
                ->values();
            $names = [
                'Ada Fern', 'Bruno Kale', 'Carla Moss', 'Dario Penn', 'Elin Shore', 'Farid Vale', 'Greta Holm', 'Hugo Lind',
                'Ines Brook', 'Jonas Reed', 'Kira Stone', 'Lasse Birch', 'Mira Dale', 'Nils Croft', 'Olga Marsh', 'Pavel Dune',
                'Rhea Glen', 'Sami Ford', 'Tilde Ash', 'Uma Wren',
            ];

            foreach ($names as $index => $name) {
                $groups[$index % $groups->count()]->members()->create([
                    'name' => $name,
                    'email' => str_replace(' ', '.', strtolower($name)).'@example.org',
                ]);
            }
        });
    }
}
