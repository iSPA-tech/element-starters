<?php

namespace Tests\Feature;

use App\Models\Group;
use App\Models\Member;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Schema;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class MemberTest extends TestCase
{
    /** @return array<string, mixed> */
    private function valid(array $changes = []): array
    {
        return [...['name' => 'Vera Quill', 'email' => 'vera.quill@example.org', 'group_id' => Group::firstWhere('name', 'Trail')->id], ...$changes];
    }

    /** @return list<string> */
    private function names(string $url): array
    {
        return $this->get($url)->assertOk()->viewData('members')->pluck('name')->all();
    }

    public function test_the_list_shows_the_newest_first_in_pages_of_eight(): void
    {
        $this->assertSame('Uma Wren', $this->names('/members')[0]);
        $this->assertCount(8, $this->names('/members'));
        $this->assertSame(['Dario Penn', 'Carla Moss', 'Bruno Kale', 'Ada Fern'], $this->names('/members?page=3'));
    }

    public function test_it_searches_in_name_and_email(): void
    {
        $this->assertSame(['Lasse Birch'], $this->names('/members?q=BIRCH'));
        $this->assertSame(['Ada Fern'], $this->names('/members?q=ada.fern@'));
        $this->get('/members?q=zzz')->assertOk()->assertSee('No match');
    }

    public function test_the_group_filter_narrows_the_search(): void
    {
        $road = Group::firstWhere('name', 'Road')->id;
        $this->assertSame(['Tilde Ash', 'Pavel Dune', 'Mira Dale', 'Jonas Reed', 'Greta Holm', 'Dario Penn', 'Ada Fern'], $this->names("/members?group={$road}"));
        // Uma Wren and Rhea Glen match the text too, but are in other groups.
        $this->assertSame(['Jonas Reed', 'Greta Holm'], $this->names("/members?group={$road}&q=re"));
    }

    public function test_the_page_links_keep_the_search_and_the_filter(): void
    {
        $this->get('/members?q=example&page=2')->assertOk()->assertSee('q=example&amp;page=3', false);
    }

    public function test_an_address_with_nonsense_shows_the_list(): void
    {
        $this->assertCount(8, $this->names('/members?q[]=1&group[]=x&page=abc'));
    }

    public function test_it_adds_a_member(): void
    {
        $this->post('/members', $this->valid(['email' => 'Vera.Quill@Example.org']))
            ->assertRedirect('/members')->assertSessionHas('status', 'Added Vera Quill.');
        $this->assertDatabaseHas('members', $this->valid());
    }

    /** @param array<string, mixed> $changes */
    #[DataProvider('refusals')]
    public function test_it_refuses_wrong_values_and_changes_nothing(array $changes, string $field, string $message): void
    {
        $this->from('/members')->post('/members', $this->valid($changes))->assertRedirect('/members')->assertSessionHasErrors([$field => $message]);
        $this->assertDatabaseCount('members', 20);
    }

    /** @return array<string, array{array<string, mixed>, string, string}> */
    public static function refusals(): array
    {
        return [
            'no name' => [['name' => ' '], 'name', 'Enter a name.'],
            'no address' => [['email' => 'vera'], 'email', 'Enter a valid email address.'],
            'address in use, other case' => [['email' => 'UMA.wren@example.org'], 'email', 'This email address is already used by another member.'],
            'unknown group' => [['group_id' => 999], 'group_id', 'Choose a group.'],
            'a list as group' => [['group_id' => [1]], 'group_id', 'Choose a group.'],
        ];
    }

    public function test_only_the_refused_form_shows_the_message_and_the_typed_text(): void
    {
        $uma = Member::firstWhere('name', 'Uma Wren');
        $page = $this->from('/members')->followingRedirects()
            ->put("/members/{$uma->id}", $this->valid(['name' => 'Typed name', 'email' => 'ada.fern@example.org', '_ispa_form' => "member-{$uma->id}"]))
            ->assertOk()->getContent();
        $this->assertSame(1, substr_count($page, 'This email address is already used by another member.'));
        $this->assertSame(1, substr_count($page, 'Typed name'));
    }

    public function test_it_changes_a_member_and_goes_back_to_the_same_page(): void
    {
        $uma = Member::firstWhere('name', 'Uma Wren');
        $this->from('/members?q=uma')->put("/members/{$uma->id}", $this->valid(['name' => 'Uma Holt', 'email' => $uma->email]))
            ->assertRedirect('/members?q=uma')->assertSessionHas('status', 'Saved Uma Holt.');
        $this->assertSame('Uma Holt', $uma->refresh()->name);
    }

    public function test_it_deletes_a_member(): void
    {
        $uma = Member::firstWhere('name', 'Uma Wren');
        $this->from('/members')->delete("/members/{$uma->id}")->assertRedirect('/members');
        $this->assertModelMissing($uma);
        $this->delete("/members/{$uma->id}")->assertNotFound()->assertSee('Page not found');
    }

    public function test_a_page_that_is_gone_leads_to_the_last_one_with_the_message(): void
    {
        Member::whereNot('name', 'Ada Fern')->limit(3)->delete();
        $ada = Member::firstWhere('name', 'Ada Fern');
        $this->assertSame(17, Member::count());
        $this->from('/members?q=example&page=3')->followingRedirects()->delete("/members/{$ada->id}")
            ->assertOk()->assertSee('page 2 of 2')->assertSee('Deleted Ada Fern.');
    }

    public function test_an_empty_list_says_so(): void
    {
        Member::query()->delete();
        $this->get('/members')->assertOk()->assertSee('No members yet');
    }

    public function test_seeding_again_adds_nothing_and_changes_nothing(): void
    {
        Member::firstWhere('name', 'Uma Wren')->delete();
        $this->seed(DatabaseSeeder::class);
        $this->assertDatabaseCount('members', 19);
        $this->assertDatabaseCount('groups', 3);
    }

    public function test_a_database_that_fails_shows_the_reason_only_with_debug(): void
    {
        Schema::drop('members');
        config(['app.debug' => true]);
        $this->get('/members')->assertStatus(503)->assertSee('The members did not load.')->assertSee('no such table');
        config(['app.debug' => false]);
        $this->get('/members?q=a')->assertStatus(503)->assertSee('Retry')->assertDontSee('no such table');
    }

    public function test_the_error_pages_have_the_look_of_the_app(): void
    {
        config(['app.debug' => false]);
        Route::get('/broken', fn () => throw new \RuntimeException('secret detail'));
        Route::get('/old', fn () => abort(419));
        $this->get('/nowhere')->assertNotFound()->assertSee('Page not found')->assertSee('Main');
        $this->get('/old')->assertStatus(419)->assertSee('This page is too old');
        $this->get('/broken')->assertStatus(500)->assertSee('Something went wrong')->assertDontSee('secret detail');
    }
}
