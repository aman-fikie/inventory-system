<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\PosSession;
use App\Models\Sale;
use App\Models\SaleItem;
use App\Models\SalePayment;
use App\Services\InventoryStockService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class SaleController extends Controller
{
    public function __construct(
        private readonly InventoryStockService $stockService
    ) {}

    public function index(Request $request)
    {
        $this->authorizeAction($request, 'view sales');

        $query = Sale::with([
            'customer',
            'user',
            'posSession.register.store',
            'items.productVariant.product',
            'payments',
        ])->latest();

        if ($request->filled('pos_session_id')) {
            $query->where('pos_session_id', $request->pos_session_id);
        }

        if ($request->filled('customer_id')) {
            $query->where('customer_id', $request->customer_id);
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where('invoice_number', 'like', "%{$search}%");
        }

        return response()->json([
            'message' => 'Sales retrieved successfully',
            'data' => $query->get(),
        ], 200);
    }

    public function store(Request $request)
    {
        $user = $this->authorizeAction($request, 'create sales');

        $validated = $request->validate([
            'pos_session_id' => 'required|integer|exists:pos_sessions,id',
            'customer_id' => 'nullable|integer|exists:customers,id',
            'invoice_number' => 'nullable|string|max:50|unique:sales,invoice_number',
            'discount_total' => 'nullable|numeric|min:0',
            'tax_total' => 'nullable|numeric|min:0',
            'notes' => 'nullable|string',
            'items' => 'required|array|min:1',
            'items.*.product_variant_id' => 'required|integer|exists:product_variants,id',
            'items.*.quantity' => 'required|numeric|min:0.001',
            'items.*.unit_price' => 'required|numeric|min:0',
            'items.*.discount' => 'nullable|numeric|min:0',
            'payments' => 'required|array|min:1',
            'payments.*.payment_method' => 'required|string|in:cash,card,mobile_money,store_credit',
            'payments.*.amount' => 'required|numeric|min:0.01',
            'payments.*.reference_number' => 'nullable|string|max:100',
        ]);

        $sale = DB::transaction(function () use ($validated, $user) {
            $session = PosSession::with('register')->lockForUpdate()->findOrFail($validated['pos_session_id']);

            if ($session->status !== 'open') {
                abort(422, 'Cannot make a sale on a closed POS session.');
            }

            $subtotal = 0;
            foreach ($validated['items'] as $item) {
                $itemSubtotal = ($item['quantity'] * $item['unit_price']) - ($item['discount'] ?? 0);
                $subtotal += $itemSubtotal;
            }

            $discountTotal = $validated['discount_total'] ?? 0.00;
            $taxTotal = $validated['tax_total'] ?? 0.00;
            $grandTotal = ($subtotal - $discountTotal) + $taxTotal;

            $totalPaid = collect($validated['payments'])->sum('amount');
            if ($totalPaid + 0.000001 < $grandTotal) {
                abort(422, 'Total payment amount is less than the grand total.');
            }

            $changeDue = $totalPaid - $grandTotal;
            $storeId = $session->register->store_id;
            $stockItems = [];

            foreach ($validated['items'] as $item) {
                $balance = $this->stockService->sellableBalanceForStore(
                    $storeId,
                    (int) $item['product_variant_id']
                );

                abort_unless(
                    $balance,
                    422,
                    'No sellable stock location is available for one of the selected products.'
                );

                abort_if(
                    (float) $balance->quantity_on_hand + 0.0005 < (float) $item['quantity'],
                    422,
                    'Insufficient stock for one of the selected products.'
                );

                $stockItems[] = [
                    'stock_location_id' => $balance->stock_location_id,
                    'product_variant_id' => $item['product_variant_id'],
                    'quantity_delta' => ((float) $item['quantity']) * -1,
                ];
            }

            $sale = Sale::create([
                'pos_session_id' => $session->id,
                'customer_id' => $validated['customer_id'] ?? null,
                'user_id' => $user->id,
                'invoice_number' => $validated['invoice_number']
                    ?? sprintf('INV-%s-%s', now()->format('Ymd'), Str::upper(Str::random(6))),
                'status' => 'completed',
                'subtotal' => $subtotal,
                'discount_total' => $discountTotal,
                'tax_total' => $taxTotal,
                'grand_total' => $grandTotal,
                'amount_paid' => $totalPaid,
                'change_due' => max(0, $changeDue),
                'notes' => $validated['notes'] ?? null,
            ]);

            foreach ($validated['items'] as $item) {
                $itemSubtotal = ($item['quantity'] * $item['unit_price']) - ($item['discount'] ?? 0);

                SaleItem::create([
                    'sale_id' => $sale->id,
                    'product_variant_id' => $item['product_variant_id'],
                    'quantity' => $item['quantity'],
                    'quantity_returned' => 0,
                    'unit_price' => $item['unit_price'],
                    'discount' => $item['discount'] ?? 0.00,
                    'subtotal' => $itemSubtotal,
                ]);
            }

            $this->stockService->postTransaction(
                $user,
                'sale_issue',
                $stockItems,
                'POS sale '.$sale->invoice_number,
                Sale::class,
                $sale->id
            );

            $cashPaidTotal = 0;
            foreach ($validated['payments'] as $payment) {
                SalePayment::create([
                    'sale_id' => $sale->id,
                    'payment_method' => $payment['payment_method'],
                    'amount' => $payment['amount'],
                    'reference_number' => $payment['reference_number'] ?? null,
                ]);

                if ($payment['payment_method'] === 'cash') {
                    $cashPaidTotal += $payment['amount'];
                }
            }

            $cashIntoDrawer = max(0, $cashPaidTotal - $changeDue);

            if ($cashIntoDrawer > 0) {
                $session->increment('cash_sales_total', $cashIntoDrawer);
            }

            return $sale;
        });

        return response()->json([
            'message' => 'Sale completed successfully',
            'data' => $sale->load(['customer', 'user', 'items.productVariant.product', 'payments']),
        ], 201);
    }

    public function show(Request $request, string $id)
    {
        $this->authorizeAction($request, 'view sales');

        $sale = Sale::with([
            'customer',
            'user',
            'posSession.register.store',
            'items.productVariant.product',
            'payments',
        ])->find($id);

        if (! $sale) {
            return response()->json(['message' => 'Sale not found'], 404);
        }

        return response()->json([
            'message' => 'Sale retrieved successfully',
            'data' => $sale,
        ], 200);
    }

    public function voidSale(Request $request, string $id)
    {
        $user = $this->authorizeAction($request, 'cancel sales');

        $sale = DB::transaction(function () use ($id, $user) {
            $sale = Sale::with(['items', 'payments', 'posSession.register'])->lockForUpdate()->findOrFail($id);

            abort_unless(
                $sale->status === 'completed',
                422,
                'Only completed sales can be cancelled.'
            );

            $storeId = $sale->posSession?->register?->store_id;
            abort_unless($storeId, 422, 'This sale is not linked to a store register.');

            $stockItems = [];

            foreach ($sale->items as $item) {
                $remaining = (float) $item->quantity - (float) $item->quantity_returned;

                if ($remaining <= 0.0005) {
                    $item->quantity_returned = $item->quantity;
                    $item->save();
                    continue;
                }

                $balance = $this->stockService->sellableBalanceForStore(
                    $storeId,
                    (int) $item->product_variant_id
                );

                abort_unless($balance, 422, 'Unable to restore stock for a cancelled sale item.');

                $stockItems[] = [
                    'stock_location_id' => $balance->stock_location_id,
                    'product_variant_id' => $item->product_variant_id,
                    'quantity_delta' => $remaining,
                ];

                $item->quantity_returned = $item->quantity;
                $item->save();
            }

            if ($stockItems !== []) {
                $this->stockService->postTransaction(
                    $user,
                    'sale_void',
                    $stockItems,
                    'Cancelled sale '.$sale->invoice_number,
                    Sale::class,
                    $sale->id
                );
            }

            $cashPaid = $sale->payments->where('payment_method', 'cash')->sum('amount');
            $cashIntoDrawer = max(0, (float) $cashPaid - (float) $sale->change_due);

            if ($sale->posSession && $sale->posSession->status === 'open' && $cashIntoDrawer > 0) {
                $sale->posSession->decrement('cash_sales_total', $cashIntoDrawer);
            }

            $sale->update([
                'status' => 'voided',
                'notes' => trim(($sale->notes ? $sale->notes."\n" : '').'Cancelled by user #'.$user->id),
            ]);

            return $sale;
        });

        return response()->json([
            'message' => 'Sale cancelled and stock restored successfully.',
            'data' => $sale->fresh(['customer', 'user', 'items.productVariant.product', 'payments']),
        ]);
    }

    public function returnSale(Request $request, string $id)
    {
        $user = $this->authorizeAction($request, 'cancel sales');

        $validated = $request->validate([
            'items' => 'required|array|min:1',
            'items.*.sale_item_id' => 'required|integer|exists:sale_items,id',
            'items.*.quantity' => 'required|numeric|gt:0',
            'notes' => 'nullable|string',
        ]);

        $sale = DB::transaction(function () use ($id, $user, $validated) {
            $sale = Sale::with(['items', 'payments', 'posSession.register'])->lockForUpdate()->findOrFail($id);

            abort_unless(
                $sale->status === 'completed',
                422,
                'Only completed sales can receive returns.'
            );

            $storeId = $sale->posSession?->register?->store_id;
            abort_unless($storeId, 422, 'This sale is not linked to a store register.');

            $stockItems = [];
            $returnedValue = 0;

            foreach ($validated['items'] as $returnItem) {
                $saleItem = $sale->items->firstWhere('id', (int) $returnItem['sale_item_id']);

                abort_unless($saleItem, 422, 'A return item does not belong to this sale.');

                $remaining = (float) $saleItem->quantity - (float) $saleItem->quantity_returned;
                abort_if(
                    (float) $returnItem['quantity'] > $remaining + 0.0005,
                    422,
                    'Return quantity exceeds the remaining quantity on a sale line.'
                );

                $unitNet = ((float) $saleItem->quantity) > 0
                    ? ((float) $saleItem->subtotal / (float) $saleItem->quantity)
                    : 0;

                $returnedValue += $unitNet * (float) $returnItem['quantity'];

                $balance = $this->stockService->sellableBalanceForStore(
                    $storeId,
                    (int) $saleItem->product_variant_id
                );

                abort_unless($balance, 422, 'Unable to restore stock for a returned item.');

                $stockItems[] = [
                    'stock_location_id' => $balance->stock_location_id,
                    'product_variant_id' => $saleItem->product_variant_id,
                    'quantity_delta' => (float) $returnItem['quantity'],
                ];

                $saleItem->quantity_returned = (float) $saleItem->quantity_returned + (float) $returnItem['quantity'];
                $saleItem->save();
            }

            $this->stockService->postTransaction(
                $user,
                'sale_return',
                $stockItems,
                $validated['notes'] ?? ('Return against '.$sale->invoice_number),
                Sale::class,
                $sale->id
            );

            $cashRatio = (float) $sale->grand_total > 0
                ? ($sale->payments->where('payment_method', 'cash')->sum('amount') / (float) $sale->grand_total)
                : 0;

            $cashToReverse = $returnedValue * min(1, $cashRatio);

            if ($sale->posSession && $sale->posSession->status === 'open' && $cashToReverse > 0) {
                $sale->posSession->decrement('cash_sales_total', $cashToReverse);
            }

            $sale->update([
                'notes' => trim(($sale->notes ? $sale->notes."\n" : '').($validated['notes'] ?? 'Partial or full return posted.')),
            ]);

            return $sale;
        });

        return response()->json([
            'message' => 'Sale return posted and stock restored successfully.',
            'data' => $sale->fresh(['customer', 'user', 'items.productVariant.product', 'payments']),
        ]);
    }

    private function authorizeAction(Request $request, string $permission)
    {
        $user = app(AuthController::class)->authenticatedUser($request);

        abort_unless($user, 401, 'Unauthenticated.');
        abort_unless($user->can($permission), 403, 'You do not have permission to perform this action.');

        return $user;
    }
}
