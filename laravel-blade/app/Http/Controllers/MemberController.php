<?php

namespace App\Http\Controllers;

use App\Http\Requests\MemberRequest;
use App\Models\Member;
use Illuminate\Database\QueryException;
use Illuminate\Http\Request;

class MemberController
{
    public function index(Request $request)
    {
        $search = trim($request->string('q')->value());
        $members = null;

        // On a local machine `?fail=1` shows what the page does when the database does not answer.
        if (! (app()->isLocal() && $request->boolean('fail'))) {
            try {
                $members = Member::query()
                    ->when($search !== '', fn ($query) => $query->where(fn ($where) => $where
                        ->where('name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%")))
                    ->orderByDesc('id')
                    ->paginate(Member::PAGE_SIZE)
                    ->withQueryString();
            } catch (QueryException $exception) {
                report($exception);
            }
        }

        // Rows were removed and this page is gone.
        if ($members && $members->currentPage() > $members->lastPage()) {
            return redirect($members->url($members->lastPage()));
        }

        return view('members.index', compact('members', 'search'));
    }

    public function store(MemberRequest $request)
    {
        $member = Member::create($request->validated());

        // A new member is first in the list: page 1 without a search.
        return to_route('members.index')->with('status', "Added {$member->name}.");
    }

    public function update(MemberRequest $request, Member $member)
    {
        $member->update($request->validated());

        return back()->with('status', "Saved {$member->name}.");
    }

    public function destroy(Member $member)
    {
        $member->delete();

        return back()->with('status', "Deleted {$member->name}.");
    }
}
