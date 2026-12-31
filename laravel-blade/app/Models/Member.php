<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Member extends Model
{
    public const PAGE_SIZE = 8;

    protected $fillable = ['name', 'email', 'group_id'];

    public function group(): BelongsTo
    {
        return $this->belongsTo(Group::class);
    }
}
