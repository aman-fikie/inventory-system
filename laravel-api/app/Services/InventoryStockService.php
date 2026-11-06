<?php

namespace App\Services;

use App\Models\StockBalance;
use App\Models\StockLocation;
use App\Models\StockTransaction;
use App\Models\User;
use Illuminate\Support\Str;

class InventoryStockService
{
    public function applyDelta(
        int $locationId,
        int $variantId,
        float $delta,
        bool $allowNegative = false
    ): StockBalance {
        $balance = StockBalance::query()
            ->where('stock_location_id', $locationId)
            ->where('product_variant_id', $variantId)
            ->lockForUpdate()
            ->first();

        if (! $balance) {
            $balance = StockBalance::create([
                'stock_location_id' => $locationId,
                'product_variant_id' => $variantId,
                'quantity_on_hand' => 0,
                'quantity_reserved' => 0,
                'reorder_level' => 0,
            ]);

            $balance = StockBalance::query()
                ->whereKey($balance->id)
                ->lockForUpdate()
                ->firstOrFail();
        }

        $newQuantity = (float) $balance->quantity_on_hand + $delta;

        abort_if(
            ! $allowNegative && $newQuantity < -0.0005,
            422,
            'Insufficient stock for this product at the selected location.'
        );

        $balance->quantity_on_hand = $newQuantity;
        $balance->save();

        return $balance;
    }

    public function postTransaction(
        User $user,
        string $type,
        array $items,
        ?string $notes = null,
        ?string $sourceType = null,
        ?int $sourceId = null
    ): StockTransaction {
        $transaction = StockTransaction::create([
            'transaction_number' => 'TEMP-'.Str::uuid(),
            'transaction_type' => $type,
            'status' => 'posted',
            'source_type' => $sourceType,
            'source_id' => $sourceId,
            'occurred_at' => now(),
            'created_by' => $user->id,
            'posted_by' => $user->id,
            'posted_at' => now(),
            'notes' => $notes,
        ]);

        $transaction->update([
            'transaction_number' => sprintf(
                'STK-%s-%06d',
                now()->format('Y'),
                $transaction->id
            ),
        ]);

        foreach ($items as $item) {
            $delta = (float) $item['quantity_delta'];

            $this->applyDelta(
                (int) $item['stock_location_id'],
                (int) $item['product_variant_id'],
                $delta
            );

            $transaction->items()->create([
                'stock_location_id' => $item['stock_location_id'],
                'product_variant_id' => $item['product_variant_id'],
                'quantity_delta' => $delta,
                'unit_cost' => $item['unit_cost'] ?? null,
                'notes' => $item['notes'] ?? null,
            ]);
        }

        return $transaction->load([
            'items.stockLocation.store',
            'items.productVariant.product',
        ]);
    }

    public function sellableBalanceForStore(int $storeId, int $variantId): ?StockBalance
    {
        return StockBalance::query()
            ->select('stock_balances.*')
            ->join('stock_locations', 'stock_locations.id', '=', 'stock_balances.stock_location_id')
            ->where('stock_balances.product_variant_id', $variantId)
            ->where('stock_locations.store_id', $storeId)
            ->where('stock_locations.is_active', true)
            ->orderByDesc('stock_locations.is_sellable')
            ->orderByDesc('stock_balances.quantity_on_hand')
            ->lockForUpdate()
            ->first();
    }

    public function assertLocationExists(int $locationId): StockLocation
    {
        return StockLocation::query()->findOrFail($locationId);
    }
}
