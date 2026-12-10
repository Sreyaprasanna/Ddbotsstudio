<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Faq extends Model
{
    use HasUuids;

    protected $fillable = [
        'parent_id',
        'question',
        'answer',
        'type',
        'sort_order',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
            'sort_order' => 'integer',
        ];
    }

    public function chatbot(): BelongsTo
    {
        return $this->belongsTo(Chatbot::class);
    }

    public function parent(): BelongsTo
    {
        return $this->belongsTo(Faq::class, 'parent_id');
    }

    public function children(): HasMany
    {
        return $this->hasMany(Faq::class, 'parent_id')
            ->orderBy('sort_order')
            ->orderBy('id');
    }
}