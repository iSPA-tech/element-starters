<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Member extends Model
{
    public const GROUPS = ['Road', 'Trail', 'Family'];

    public const PAGE_SIZE = 8;

    protected $fillable = ['name', 'email', 'group'];
}
