<?php

namespace App\Http\Requests;

use App\Models\Member;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/** The rules for adding and for editing a member. */
class MemberRequest extends FormRequest
{
    /** Everyone may: this starter has no login. Put your permission check here. */
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:80'],
            'email' => ['required', 'email', 'max:120', Rule::unique('members')->ignore($this->route('member'))],
            'group' => ['required', Rule::in(Member::GROUPS)],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'Enter a name.',
            'email.required' => 'Enter an email address.',
            'email.email' => 'Enter a valid email address.',
            'email.unique' => 'This email address is already used by another member.',
            'group.required' => 'Choose a group.',
        ];
    }
}
