<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class QuoteItem extends Model
{
    protected $fillable = ['quote_id', 'part_id', 'quantity', 'unit_price'];
    protected function casts(): array { return ['unit_price' => 'decimal:2', 'quantity' => 'integer']; }
    public function part(): BelongsTo { return $this->belongsTo(Part::class); }
}
