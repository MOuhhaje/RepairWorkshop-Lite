<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Repair extends Model
{
    protected $fillable = ['device_id', 'technician_id', 'description', 'diagnosis', 'status', 'test_result', 'received_at', 'closed_at'];

    public function device(): BelongsTo { return $this->belongsTo(Device::class); }
    public function technician(): BelongsTo { return $this->belongsTo(User::class, 'technician_id'); }
    public function quote(): HasOne { return $this->hasOne(Quote::class); }
}
