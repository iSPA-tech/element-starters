<?php

namespace Database\Seeders;

use App\Models\Member;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /** Invented people. */
    public function run(): void
    {
        $names = [
            'Ada Fern', 'Bruno Kale', 'Carla Moss', 'Dario Penn', 'Elin Shore', 'Farid Vale', 'Greta Holm', 'Hugo Lind',
            'Ines Brook', 'Jonas Reed', 'Kira Stone', 'Lasse Birch', 'Mira Dale', 'Nils Croft', 'Olga Marsh', 'Pavel Dune',
            'Rhea Glen', 'Sami Ford', 'Tilde Ash', 'Uma Wren',
        ];

        foreach ($names as $index => $name) {
            Member::create([
                'name' => $name,
                'email' => str_replace(' ', '.', strtolower($name)).'@example.org',
                'group' => Member::GROUPS[$index % count(Member::GROUPS)],
            ]);
        }
    }
}
