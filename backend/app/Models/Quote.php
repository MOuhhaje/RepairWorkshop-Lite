<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Quote extends Model
{
    protected $fillable = ['repair_id', 'labor_cost', 'status', 'submitted_at', 'decided_at'];
    protected $appends = ['total'];
    protected function casts(): array { return ['labor_cost' => 'decimal:2', 'submitted_at' => 'datetime', 'decided_at' => 'datetime']; }
    public function items(): HasMany { return $this->hasMany(QuoteItem::class); }

    public static function cents(string $amount): int
    {
        [$whole, $fraction] = array_pad(explode('.', $amount, 2), 2, '');
        return (int) $whole * 100 + (int) str_pad($fraction, 2, '0');
    }

    public static function money(int $cents): string
    {
        return intdiv($cents, 100).'.'.str_pad((string) ($cents % 100), 2, '0', STR_PAD_LEFT);
    }

    public function getTotalAttribute(): string
    {
        $total = self::cents($this->labor_cost);
        foreach ($this->items as $item) {
            $total += self::cents($item->unit_price) * $item->quantity;
        }
        return self::money($total);
    }
}
