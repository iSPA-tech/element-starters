<?php

namespace App\Http\Controllers;

use App\Http\Requests\MemberRequest;
use App\Models\Group;
use App\Models\Member;
use Illuminate\Database\QueryException;
use Illuminate\Http\Request;

class MemberController
{
    public function index(Request $request)
    {
        // The address can hold anything (`?q[]=1`), so only a text and a number are taken from it.
        $search = is_string($request->query('q')) ? $request->query('q') : '';
        $groupId = filter_var($request->query('group'), FILTER_VALIDATE_INT) ?: null;

        try {
            // On a local machine `?fail=1` shows what the page does when the database does not answer.
            if (app()->isLocal() && $request->boolean('fail')) {
                throw new QueryException('sqlite', 'select 1', [], new \Exception('Asked for with ?fail=1.'));
            }

            $groups = Group::orderBy('name')->get();
            $members = Member::with('group')
                ->when($search !== '', fn ($query) => $query->where(fn ($where) => $where
                    ->whereLike('name', "%{$search}%")
                    ->orWhereLike('email', "%{$search}%")))
                ->when($groupId, fn ($query) => $query->where('group_id', $groupId))
                ->orderByDesc('id')
                ->paginate(Member::PAGE_SIZE)
                ->withQueryString();
        } catch (QueryException $exception) {
            report($exception);

            // The reason is for the developer only.
            return response()->view('members.failed', ['reason' => config('app.debug') ? $exception->getMessage() : ''], 503);
        }

        // Rows were removed and this page is gone: go to the last one, and take the message along.
        if ($members->currentPage() > $members->lastPage()) {
            $request->session()->reflash();

            return redirect($members->url($members->lastPage()));
        }

        return view('members.index', compact('members', 'groups', 'search', 'groupId'));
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
