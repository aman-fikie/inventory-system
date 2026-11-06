<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StockTransactionItem extends Model
{
    use HasFactory;

    public $timestamps = false;

    protected $fillable = [
        'stock_transaction_id',
        'stock_location_id',
        'product_variant_id',
        'quantity_delta',
        'unit_cost',
        'notes',
    ];

    protected $casts = [
        'quantity_delta' => 'decimal:3',
        'unit_cost' => 'decimal:2',
        'created_at' => 'datetime',
    ];

    public function stockTransaction(): BelongsTo
    {
        return $this->belongsTo(StockTransaction::class);
    }

    public function stockLocation(): BelongsTo
    {
        return $this->belongsTo(StockLocation::class);
    }

    public function productVariant(): BelongsTo
    {
        return $this->belongsTo(ProductVariant::class);
    }
}
