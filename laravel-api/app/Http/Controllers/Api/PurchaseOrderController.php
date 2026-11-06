<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\PurchaseOrder;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PurchaseOrderController extends Controller
{
    private function authorizeAction(Request $request, string $permission): void
    {
        $user = app(AuthController::class)->authenticatedUser($request);

        abort_unless($user, 401, 'Unauthenticated.');
        abort_unless(
            $user->can($permission),
            403,
            'You do not have permission to perform this action.'
        );
    }

    public function index(Request $request)
    {
        $this->authorizeAction($request, 'view purchases');

        $query = PurchaseOrder::with([
            'supplier',
            'store',
            'items.productVariant.product',
            'goodsReceipts',
        ]);

        if ($request->filled('supplier_id')) {
            $query->where('supplier_id', $request->supplier_id);
        }

        if ($request->filled('store_id')) {
            $query->where('store_id', $request->store_id);
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('search')) {
            $search = $request->search;

            $query->where('po_number', 'like', "%{$search}%");
        }

        $orders = $query->latest()->paginate(
            min((int) $request->input('per_page', 15), 100)
        );

        return response()->json([
            'message' => 'Purchase orders retrieved successfully',
            'data' => $orders,
        ]);
    }

    public function store(Request $request)
    {
        $this->authorizeAction($request, 'create purchases');

        $validated = $request->validate([
            'supplier_id' => 'required|integer|exists:suppliers,id',
            'store_id' => 'required|integer|exists:stores,id',
            'po_number' => 'required|string|max:50|unique:purchase_orders,po_number',
            'order_date' => 'required|date',
            'expected_delivery_date' => 'nullable|date|after_or_equal:order_date',
            'discount_total' => 'nullable|numeric|min:0',
            'tax_total' => 'nullable|numeric|min:0',
            'notes' => 'nullable|string',
            'items' => 'required|array|min:1',
            'items.*.product_variant_id' => 'required|integer|exists:product_variants,id',
            'items.*.quantity_ordered' => 'required|numeric|min:0.001',
            'items.*.unit_cost' => 'required|numeric|min:0',
        ]);

        $po = DB::transaction(function () use ($validated) {
            $subtotal = 0;

            foreach ($validated['items'] as $item) {
                $subtotal += (float) $item['quantity_ordered']
                    * (float) $item['unit_cost'];
            }

            $discount = (float) ($validated['discount_total'] ?? 0);
            $tax = (float) ($validated['tax_total'] ?? 0);

            if ($discount > $subtotal) {
                abort(422, 'Discount cannot exceed the subtotal.');
            }

            $po = PurchaseOrder::create([
                'supplier_id' => $validated['supplier_id'],
                'store_id' => $validated['store_id'],
                'po_number' => $validated['po_number'],
                'status' => 'pending',
                'order_date' => $validated['order_date'],
                'expected_delivery_date' =>
                $validated['expected_delivery_date'] ?? null,
                'subtotal' => $subtotal,
                'discount_total' => $discount,
                'tax_total' => $tax,
                'grand_total' => $subtotal - $discount + $tax,
                'notes' => $validated['notes'] ?? null,
            ]);

            foreach ($validated['items'] as $item) {
                $po->items()->create([
                    'product_variant_id' => $item['product_variant_id'],
                    'quantity_ordered' => $item['quantity_ordered'],
                    'quantity_received' => 0,
                    'unit_cost' => $item['unit_cost'],
                    'subtotal' =>
                    $item['quantity_ordered'] * $item['unit_cost'],
                ]);
            }

            return $po;
        });

        return response()->json([
            'message' => 'Purchase order created successfully.',
            'data' => $po->load([
                'supplier',
                'store',
                'items.productVariant.product',
            ]),
        ], 201);
    }

    public function show(Request $request, string $id)
    {
        $this->authorizeAction($request, 'view purchases');

        $po = PurchaseOrder::with([
            'supplier',
            'store',
            'items.productVariant.product',
            'goodsReceipts.items.productVariant.product',
            'goodsReceipts.stockLocation',
        ])->find($id);

        if (! $po) {
            return response()->json([
                'message' => 'Purchase order not found.',
            ], 404);
        }

        return response()->json([
            'message' => 'Purchase order retrieved successfully.',
            'data' => $po,
        ]);
    }

    public function update(Request $request, string $id)
    {
        $this->authorizeAction($request, 'create purchases');

        $po = PurchaseOrder::find($id);

        if (! $po) {
            return response()->json([
                'message' => 'Purchase order not found.',
            ], 404);
        }

        if ($po->status !== 'pending') {
            return response()->json([
                'message' => 'Only pending purchase orders can be updated.',
            ], 422);
        }

        $validated = $request->validate([
            'expected_delivery_date' => 'sometimes|nullable|date',
            'notes' => 'sometimes|nullable|string',
        ]);

        $po->update($validated);

        return response()->json([
            'message' => 'Purchase order updated successfully.',
            'data' => $po->fresh([
                'supplier',
                'store',
                'items.productVariant.product',
            ]),
        ]);
    }

    public function approve(Request $request, string $id)
    {
        $this->authorizeAction($request, 'approve purchases');

        $po = DB::transaction(function () use ($id) {
            $po = PurchaseOrder::with('items')
                ->lockForUpdate()
                ->find($id);

            if (! $po) {
                abort(404, 'Purchase order not found.');
            }

            if ($po->status !== 'pending') {
                abort(422, 'Only pending purchase orders can be approved.');
            }

            if ($po->items->isEmpty()) {
                abort(422, 'A purchase order without items cannot be approved.');
            }

            $po->update(['status' => 'approved']);

            return $po;
        });

        return response()->json([
            'message' => 'Purchase order approved successfully. No stock has been added yet.',
            'data' => $po->fresh([
                'supplier',
                'store',
                'items.productVariant.product',
            ]),
        ]);
    }

    public function receivableItems(Request $request, string $id)
    {
        $this->authorizeAction($request, 'view purchases');

        $po = PurchaseOrder::with([
            'supplier',
            'store',
            'items.productVariant.product',
        ])->find($id);

        if (! $po) {
            return response()->json([
                'message' => 'Purchase order not found.',
            ], 404);
        }

        if (! in_array($po->status, ['approved', 'partially_received'], true)) {
            return response()->json([
                'message' => 'Only approved or partially received purchase orders can be received.',
            ], 422);
        }

        $items = $po->items->map(function ($item) {
            $remaining = max(
                0,
                (float) $item->quantity_ordered -
                    (float) $item->quantity_received
            );

            return [
                'purchase_order_item_id' => $item->id,
                'product_variant_id' => $item->product_variant_id,
                'product_variant' => $item->productVariant,
                'quantity_ordered' => (float) $item->quantity_ordered,
                'quantity_received' => (float) $item->quantity_received,
                'remaining_quantity' => $remaining,
                'unit_cost' => (float) $item->unit_cost,
            ];
        })->filter(fn($item) => $item['remaining_quantity'] > 0)
            ->values();

        return response()->json([
            'message' => 'Receivable items retrieved successfully.',
            'data' => [
                'purchase_order' => $po,
                'items' => $items,
            ],
        ]);
    }

    public function destroy(Request $request, string $id)
    {
        $this->authorizeAction($request, 'approve purchases');

        $po = PurchaseOrder::find($id);

        if (! $po) {
            return response()->json([
                'message' => 'Purchase order not found.',
            ], 404);
        }

        if (! in_array($po->status, ['pending', 'cancelled'], true)) {
            return response()->json([
                'message' => 'Approved or received purchase orders cannot be deleted.',
            ], 422);
        }

        $po->delete();

        return response()->json([
            'message' => 'Purchase order deleted successfully.',
        ]);
    }
}
