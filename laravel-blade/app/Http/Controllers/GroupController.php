<?php

namespace App\Http\Controllers;

use App\Models\Group;
use Illuminate\Http\Request;

class GroupController
{
    public function index()
    {
        return view('groups.index', ['groups' => Group::withCount('members')->orderBy('name')->get()]);
    }

    /**
     * The page sends this form with `fetch` and asks for JSON: Laravel then answers a refusal with 422 and the messages.
     * Without JavaScript the same form is posted as usual, and the answer is a redirect.
     */
    public function update(Request $request, Group $group)
    {
        $group->update($request->validate(
            ['meeting_point' => ['required', 'string', 'max:80']],
            ['meeting_point.required' => 'Enter a meeting point.'],
        ));
        $message = "Saved {$group->name}.";

        return $request->expectsJson() ? response()->json(['message' => $message]) : back()->with('status', $message);
    }
}
