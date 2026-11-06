<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\StockTransaction;
use App\Services\InventoryStockService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class StockTransactionController extends Controller
{
    public function __construct(
        private readonly InventoryStockService $stockService
    ) {}

    public function index(Request $request): JsonResponse
    {
        $this->authorizeAction($request, 'view inventory');

        $query = StockTransaction::query()
            ->with([
                'items.stockLocation.store',
                'items.productVariant.product',
            ])
            ->latest();

        if ($request->filled('transaction_type')) {
            $query->where('transaction_type', $request->input('transaction_type'));
        }

        if ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }

        return response()->json([
            'message' => 'Stock transactions retrieved successfully.',
            'data' => $query->get(),
        ]);
    }

    public function show(Request $request, string $id): JsonResponse
    {
        $this->authorizeAction($request, 'view inventory');

        $transaction = StockTransaction::with([
            'items.stockLocation.store',
            'items.productVariant.product',
        ])->find($id);

        if (! $transaction) {
            return response()->json([
                'message' => 'Stock transaction not found.',
            ], 404);
        }

        return response()->json([
            'message' => 'Stock transaction retrieved successfully.',
            'data' => $transaction,
        ]);
    }

    public function adjust(Request $request): JsonResponse
    {
        $user = $this->authorizeAction($request, 'adjust inventory');

        $validated = $request->validate([
            'stock_location_id' => ['required', 'integer', 'exists:stock_locations,id'],
            'direction' => ['required', 'string', 'in:in,out'],
            'reason' => ['nullable', 'string', 'max:255'],
            'notes' => ['nullable', 'string'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.product_variant_id' => ['required', 'integer', 'distinct', 'exists:product_variants,id'],
            'items.*.quantity' => ['required', 'numeric', 'gt:0'],
        ]);

        $transaction = DB::transaction(function () use ($validated, $user) {
            $direction = $validated['direction'];
            $multiplier = $direction === 'in' ? 1 : -1;

            $items = collect($validated['items'])->map(function (array $item) use ($validated, $multiplier) {
                return [
                    'stock_location_id' => $validated['stock_location_id'],
                    'product_variant_id' => $item['product_variant_id'],
                    'quantity_delta' => ((float) $item['quantity']) * $multiplier,
                ];
            })->all();

            return $this->stockService->postTransaction(
                $user,
                $direction === 'in' ? 'adjustment_in' : 'adjustment_out',
                $items,
                $validated['notes'] ?? $validated['reason'] ?? null
            );
        });

        return response()->json([
            'message' => 'Stock adjustment posted successfully.',
            'data' => $transaction,
        ], 201);
    }

    public function transfer(Request $request): JsonResponse
    {
        $user = $this->authorizeAction($request, 'transfer inventory');

        $validated = $request->validate([
            'from_stock_location_id' => ['required', 'integer', 'exists:stock_locations,id'],
            'to_stock_location_id' => ['required', 'integer', 'different:from_stock_location_id', 'exists:stock_locations,id'],
            'notes' => ['nullable', 'string'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.product_variant_id' => ['required', 'integer', 'distinct', 'exists:product_variants,id'],
            'items.*.quantity' => ['required', 'numeric', 'gt:0'],
        ]);

        $transaction = DB::transaction(function () use ($validated, $user) {
            $items = [];

            foreach ($validated['items'] as $item) {
                $quantity = (float) $item['quantity'];

                $items[] = [
                    'stock_location_id' => $validated['from_stock_location_id'],
                    'product_variant_id' => $item['product_variant_id'],
                    'quantity_delta' => $quantity * -1,
                ];

                $items[] = [
                    'stock_location_id' => $validated['to_stock_location_id'],
                    'product_variant_id' => $item['product_variant_id'],
                    'quantity_delta' => $quantity,
                ];
            }

            return $this->stockService->postTransaction(
                $user,
                'transfer',
                $items,
                $validated['notes'] ?? null
            );
        });

        return response()->json([
            'message' => 'Stock transfer posted successfully.',
            'data' => $transaction,
        ], 201);
    }

    private function authorizeAction(Request $request, string $permission)
    {
        $user = app(AuthController::class)->authenticatedUser($request);

        abort_unless($user, 401, 'Unauthenticated.');
        abort_unless(
            $user->can($permission),
            403,
            'You do not have permission to perform this action.'
        );

        return $user;
    }
}
