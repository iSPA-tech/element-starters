<?php

namespace Tests\Feature;

use App\Models\Group;
use Tests\TestCase;

class GroupTest extends TestCase
{
    public function test_the_page_shows_each_group_with_its_number_of_members(): void
    {
        $this->assertSame(['Family' => 6, 'Road' => 7, 'Trail' => 7], $this->get('/groups')->assertOk()->viewData('groups')->pluck('members_count', 'name')->all());
    }

    public function test_a_request_for_json_gets_json(): void
    {
        $road = Group::firstWhere('name', 'Road');
        $this->putJson("/groups/{$road->id}", ['meeting_point' => 'Harbour'])->assertOk()->assertExactJson(['message' => 'Saved Road.']);
        $this->putJson("/groups/{$road->id}", ['meeting_point' => ''])->assertUnprocessable()->assertJsonPath('errors.meeting_point.0', 'Enter a meeting point.');
        $this->assertSame('Harbour', $road->refresh()->meeting_point);
    }

    public function test_the_same_form_works_without_javascript(): void
    {
        $road = Group::firstWhere('name', 'Road');
        $this->from('/groups')->put("/groups/{$road->id}", ['meeting_point' => 'Harbour'])->assertRedirect('/groups')->assertSessionHas('status', 'Saved Road.');
        $this->from('/groups')->put("/groups/{$road->id}", ['meeting_point' => ''])->assertRedirect('/groups')->assertSessionHasErrors('meeting_point');
    }
}
