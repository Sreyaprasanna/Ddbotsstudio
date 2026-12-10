<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\HasOne;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Company extends Model
{
    use HasUuids;

    protected $fillable = [
        'name',
        'slug',
        'email',
        'website',
        'logo',
        'description',
        'status',
    ];

    public function users(): BelongsToMany
    {
        return $this->belongsToMany(
            User::class,
            'company_users'
        )
        ->withPivot('role', 'status')
        ->withTimestamps();
    }
    public function chatbot(): HasOne
{
    return $this->hasOne(Chatbot::class);
}
}