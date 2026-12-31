<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/** The rules for adding and for editing a member. A refusal goes back to the page, and each message to its field. */
class MemberRequest extends FormRequest
{
    /** Everyone may: this starter has no login. Put your permission check here. */
    public function authorize(): bool
    {
        return true;
    }

    /** `Ada@example.org` and `ada@example.org` are the same address. */
    protected function prepareForValidation(): void
    {
        if (is_string($this->email)) {
            $this->merge(['email' => mb_strtolower($this->email)]);
        }
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:80'],
            'email' => ['required', 'string', 'email', 'max:120', Rule::unique('members')->ignore($this->route('member'))],
            'group_id' => ['required', 'integer', 'exists:groups,id'],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'Enter a name.',
            'email.required' => 'Enter an email address.',
            'email.email' => 'Enter a valid email address.',
            'email.unique' => 'This email address is already used by another member.',
            'group_id.*' => 'Choose a group.',
        ];
    }
}
