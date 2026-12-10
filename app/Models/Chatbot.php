<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Chatbot extends Model
{
    use HasUuids;

    protected $fillable = [
        'public_id',
        'name',
        'welcome_message',
        'fallback_message',
        'primary_color',
        'avatar',
        'status',
    ];

    public function company(): BelongsTo
    {
        return $this->belongsTo(Company::class);
    }


    public function faqs(): HasMany
{
    return $this->hasMany(Faq::class);
}

public function rootFaqs(): HasMany
{
    return $this->hasMany(Faq::class)
        ->whereNull('parent_id')
        ->orderBy('sort_order')
        ->orderBy('id');
}
}