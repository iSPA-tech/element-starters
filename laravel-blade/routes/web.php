<?php

use App\Http\Controllers\MemberController;
use Illuminate\Support\Facades\Route;

// There is no login and no authorisation: add both before these routes go online.
Route::redirect('/', '/members');
Route::resource('members', MemberController::class)->only(['index', 'store', 'update', 'destroy']);
Route::view('/about', 'about')->name('about');
