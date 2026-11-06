<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\GoodsReceipt;
use App\Models\GoodsReceiptItem;
use App\Models\PurchaseOrder;
use App\Models\PurchaseOrderItem;
use App\Models\StockBalance;
use App\Models\StockLocation;
use App\Models\User;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class GoodsReceiptController extends Controller
{
    /**
     * Display goods receipts.
     */
    public function index(Request $request): JsonResponse
    {
        $this->authorizeAction($request, 'view purchases');

        $query = GoodsReceipt::with([
            'purchaseOrder.supplier',
            'store',
            'stockLocation',
            'creator',
            'poster',
            'items.productVariant.product',
        ]);

        if ($request->filled('purchase_order_id')) {
            $query->where(
                'purchase_order_id',
                $request->input('purchase_order_id')
            );
        }

        if ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }

        if ($request->filled('search')) {
            $search = $request->input('search');

            $query->where('grn_number', 'like', "%{$search}%");
        }

        $perPage = min(
            max((int) $request->input('per_page', 15), 1),
            100
        );

        return response()->json([
            'message' => 'Goods receipts retrieved successfully.',
            'data' => $query->latest()->paginate($perPage),
        ]);
    }

    /**
     * Create a goods receipt draft.
     *
     * Creating a draft DOES NOT update stock.
     */
    public function store(Request $request): JsonResponse
    {
        $user = $this->authorizeAction($request, 'create purchases');

        $validated = $request->validate([
            'purchase_order_id' => [
                'required',
                'integer',
                'exists:purchase_orders,id',
            ],

            'stock_location_id' => [
                'required',
                'integer',
                'exists:stock_locations,id',
            ],

            'received_date' => [
                'required',
                'date',
            ],

            'notes' => [
                'nullable',
                'string',
            ],

            'items' => [
                'required',
                'array',
                'min:1',
            ],

            'items.*.product_variant_id' => [
                'required',
                'integer',
                'distinct',
                'exists:product_variants,id',
            ],

            'items.*.quantity_received' => [
                'required',
                'numeric',
                'gt:0',
            ],
        ]);

        $receipt = DB::transaction(function () use ($validated, $user) {

            $purchaseOrder = PurchaseOrder::query()
                ->lockForUpdate()
                ->findOrFail($validated['purchase_order_id']);

            $this->assertReceivablePurchaseOrder($purchaseOrder);

            $stockLocation = StockLocation::query()
                ->findOrFail($validated['stock_location_id']);

            abort_unless(
                (int) $stockLocation->store_id ===
                    (int) $purchaseOrder->store_id,
                422,
                'The stock location must belong to the purchase order store.'
            );

            $purchaseOrderItems = PurchaseOrderItem::query()
                ->where('purchase_order_id', $purchaseOrder->id)
                ->lockForUpdate()
                ->get();

            $this->assertQuantitiesRemain(
                $purchaseOrderItems,
                $validated['items']
            );

            /*
             * Create a temporary unique reference first.
             * Replace it with the final ID-based GRN number
             * after the database generates the receipt ID.
             */
            $receipt = GoodsReceipt::create([
                'purchase_order_id' => $purchaseOrder->id,
                'store_id' => $purchaseOrder->store_id,
                'stock_location_id' => $stockLocation->id,

                'grn_number' => 'TEMP-' . Str::uuid(),

                'received_date' => $validated['received_date'],
                'notes' => $validated['notes'] ?? null,
                'status' => 'draft',
                'created_by' => $user->id,
            ]);

            $receipt->update([
                'grn_number' => sprintf(
                    'GRN-%s-%06d',
                    now()->format('Y'),
                    $receipt->id
                ),
            ]);

            foreach ($validated['items'] as $item) {
                $receipt->items()->create([
                    'product_variant_id' => $item['product_variant_id'],
                    'quantity_received' => $item['quantity_received'],
                ]);
            }

            return $receipt;
        });

        return response()->json([
            'message' => 'Goods receipt draft created successfully.',
            'data' => $receipt->load([
                'purchaseOrder.supplier',
                'store',
                'stockLocation',
                'creator',
                'items.productVariant.product',
            ]),
        ], 201);
    }

    /**
     * Display one goods receipt.
     */
    public function show(Request $request, string $id): JsonResponse
    {
        $this->authorizeAction($request, 'view purchases');

        $receipt = GoodsReceipt::with([
            'purchaseOrder.supplier',
            'store',
            'stockLocation',
            'creator',
            'poster',
            'items.productVariant.product',
        ])->find($id);

        if (! $receipt) {
            return response()->json([
                'message' => 'Goods receipt not found.',
            ], 404);
        }

        return response()->json([
            'message' => 'Goods receipt retrieved successfully.',
            'data' => $receipt,
        ]);
    }

    /**
     * Post a draft goods receipt.
     *
     * Stock changes happen ONLY here.
     */
    public function post(Request $request, string $id): JsonResponse
    {
        $user = $this->authorizeAction($request, 'create purchases');

        $receipt = DB::transaction(function () use ($id, $user) {

            $receipt = GoodsReceipt::query()
                ->lockForUpdate()
                ->findOrFail($id);

            abort_unless(
                $receipt->status === 'draft',
                422,
                'Only draft goods receipts can be posted.'
            );

            $purchaseOrder = PurchaseOrder::query()
                ->lockForUpdate()
                ->findOrFail($receipt->purchase_order_id);

            $this->assertReceivablePurchaseOrder($purchaseOrder);

            $receiptItems = GoodsReceiptItem::query()
                ->where('goods_receipt_id', $receipt->id)
                ->get();

            abort_if(
                $receiptItems->isEmpty(),
                422,
                'This goods receipt has no items.'
            );

            $purchaseOrderItems = PurchaseOrderItem::query()
                ->where('purchase_order_id', $purchaseOrder->id)
                ->lockForUpdate()
                ->get();

            $this->assertQuantitiesRemain(
                $purchaseOrderItems,
                $receiptItems->map(fn(GoodsReceiptItem $item) => [
                    'product_variant_id' => $item->product_variant_id,
                    'quantity_received' => $item->quantity_received,
                ])->all()
            );

            $stockLocation = StockLocation::query()
                ->findOrFail($receipt->stock_location_id);

            abort_unless(
                (int) $stockLocation->store_id ===
                    (int) $purchaseOrder->store_id,
                422,
                'The stock location must belong to the purchase order store.'
            );

            foreach ($receiptItems as $receiptItem) {

                $remainingToApply = (float) $receiptItem->quantity_received;

                foreach (
                    $purchaseOrderItems->where(
                        'product_variant_id',
                        $receiptItem->product_variant_id
                    ) as $purchaseOrderItem
                ) {
                    $remainingOnOrder =
                        (float) $purchaseOrderItem->quantity_ordered -
                        (float) $purchaseOrderItem->quantity_received;

                    $quantityToApply = min(
                        $remainingToApply,
                        $remainingOnOrder
                    );

                    if ($quantityToApply <= 0) {
                        continue;
                    }

                    $purchaseOrderItem->quantity_received =
                        (float) $purchaseOrderItem->quantity_received +
                        $quantityToApply;

                    $purchaseOrderItem->save();

                    $remainingToApply -= $quantityToApply;
                }

                abort_if(
                    $remainingToApply > 0.0005,
                    422,
                    'A goods receipt quantity exceeds the remaining purchase order quantity.'
                );

                $balance = StockBalance::query()
                    ->where('stock_location_id', $stockLocation->id)
                    ->where(
                        'product_variant_id',
                        $receiptItem->product_variant_id
                    )
                    ->lockForUpdate()
                    ->first();

                if (! $balance) {
                    $balance = new StockBalance([
                        'stock_location_id' => $stockLocation->id,
                        'product_variant_id' =>
                        $receiptItem->product_variant_id,
                        'quantity_on_hand' => 0,
                    ]);
                }

                $balance->quantity_on_hand =
                    (float) $balance->quantity_on_hand +
                    (float) $receiptItem->quantity_received;

                $balance->save();
            }

            $allItemsReceived = $purchaseOrderItems->every(
                fn(PurchaseOrderItem $item) =>
                (float) $item->quantity_received >=
                    (float) $item->quantity_ordered
            );

            $purchaseOrder->update([
                'status' => $allItemsReceived
                    ? 'received'
                    : 'partially_received',
            ]);

            $receipt->update([
                'status' => 'posted',
                'posted_by' => $user->id,
                'posted_at' => now(),
            ]);

            return $receipt;
        });

        return response()->json([
            'message' =>
            'Goods receipt posted and stock balances updated successfully.',

            'data' => $receipt->fresh([
                'purchaseOrder.supplier',
                'store',
                'stockLocation',
                'creator',
                'poster',
                'items.productVariant.product',
            ]),
        ]);
    }

    /**
     * Only approved or partially received POs can receive goods.
     */
    private function assertReceivablePurchaseOrder(
        PurchaseOrder $purchaseOrder
    ): void {
        abort_unless(
            in_array(
                $purchaseOrder->status,
                ['approved', 'partially_received'],
                true
            ),
            422,
            'Only approved or partially received purchase orders can be received.'
        );
    }

    /**
     * Prevent receiving more than the outstanding PO quantities.
     */
    private function assertQuantitiesRemain(
        Collection $purchaseOrderItems,
        array $items
    ): void {
        $requestedByVariant = collect($items)->groupBy(
            'product_variant_id'
        );

        foreach ($requestedByVariant as $variantId => $requestedItems) {

            $remaining = $purchaseOrderItems
                ->where('product_variant_id', (int) $variantId)
                ->sum(fn(PurchaseOrderItem $item) => max(
                    0,
                    (float) $item->quantity_ordered -
                        (float) $item->quantity_received
                ));

            $requested = $requestedItems->sum(
                fn(array $item) =>
                (float) $item['quantity_received']
            );

            abort_if(
                $requested > $remaining + 0.0005,
                422,
                'A goods receipt quantity exceeds the remaining purchase order quantity.'
            );
        }
    }

    /**
     * Authenticate the user and verify permission.
     */
    private function authorizeAction(
        Request $request,
        string $permission
    ): User {
        $user = app(AuthController::class)
            ->authenticatedUser($request);

        if (! $user) {
            abort(401, 'Unauthenticated.');
        }

        abort_unless(
            $user->can($permission),
            403,
            'You do not have permission to perform this action.'
        );

        return $user;
    }
}
