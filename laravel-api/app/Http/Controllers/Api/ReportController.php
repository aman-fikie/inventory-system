<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Controllers\Api\AuthController;
use App\Models\PurchaseOrder;
use App\Models\Sale;
use App\Models\StockBalance;
use App\Models\PosSession;
use App\Models\Supplier;
use App\Models\SupplierPayment;
use Illuminate\Http\Request;

class ReportController extends Controller
{
    // 1. Sales Summary & Revenue Report
    public function salesReport(Request $request)
    {
        $this->authorizeAction($request, 'view reports');

        $this->validateDateRange($request);
        $query = Sale::with(['user', 'posSession.register.store', 'customer']);
        $this->applyDateRange($query, $request, 'created_at');

        if ($request->has('store_id')) {
            $storeId = $request->store_id;
            $query->whereHas('posSession.register', function ($q) use ($storeId) {
                $q->where('store_id', $storeId);
            });
        }

        $sales = $query->get();

        $summary = [
            'total_sales_count' => $sales->count(),
            'total_revenue' => $sales->sum('grand_total'),
            'total_discount' => $sales->sum('discount_total'),
            'total_tax' => $sales->sum('tax_total'),
            'sales' => $sales,
        ];

        return response()->json([
            'message' => 'Sales report retrieved successfully',
            'data' => $summary,
        ], 200);
    }

    // 2. Low Stock Inventory Alert Report
    public function lowStockReport(Request $request)
    {
        $this->authorizeAction($request, 'view reports');

        $this->validateDateRange($request);
        $query = StockBalance::with(['stockLocation.store', 'productVariant.product'])
            ->whereColumn('quantity_on_hand', '<=', 'reorder_level');
        $this->applyDateRange($query, $request, 'updated_at');

        if ($request->has('store_id')) {
            $storeId = $request->store_id;
            $query->whereHas('stockLocation', function ($q) use ($storeId) {
                $q->where('store_id', $storeId);
            });
        }

        return response()->json([
            'message' => 'Low stock report retrieved successfully',
            'data' => $query->get(),
        ], 200);
    }

    // 3. Cash Drawer / Shift Reconciliation Report
    public function cashReconciliationReport(Request $request)
    {
        $this->authorizeAction($request, 'view reports');

        $this->validateDateRange($request);
        $query = PosSession::with(['register.store', 'user'])
            ->where('status', 'closed');
        $this->applyDateRange($query, $request, 'closed_at');

        if ($request->has('register_id')) {
            $query->where('register_id', $request->register_id);
        }

        $sessions = $query->get()->map(function ($session) {
            $discrepancy = $session->closing_balance - $session->expected_cash_balance;
            return [
                'session_id' => $session->id,
                'register' => $session->register->name ?? 'N/A',
                'store' => $session->register->store->name ?? 'N/A',
                'cashier' => $session->user->name ?? 'N/A',
                'opening_balance' => $session->opening_balance,
                'cash_sales_total' => $session->cash_sales_total,
                'expected_cash_balance' => $session->expected_cash_balance,
                'closing_balance' => $session->closing_balance,
                'discrepancy' => $discrepancy, // Positive = overage, Negative = shortage
                'opened_at' => $session->opened_at,
                'closed_at' => $session->closed_at,
                'notes' => $session->notes,
            ];
        });

        return response()->json([
            'message' => 'Cash drawer reconciliation report retrieved successfully',
            'data' => $sessions,
        ], 200);
    }

    public function inventoryReport(Request $request)
    {
        $this->authorizeAction($request, 'view reports');

        $this->validateDateRange($request);
        $query = StockBalance::with(['stockLocation.store', 'productVariant.product']);
        $this->applyDateRange($query, $request, 'updated_at');

        if ($request->filled('store_id')) {
            $storeId = $request->store_id;
            $query->whereHas('stockLocation', function ($q) use ($storeId) {
                $q->where('store_id', $storeId);
            });
        }

        $balances = $query->get();

        return response()->json([
            'message' => 'Inventory report retrieved successfully',
            'data' => [
                'location_count' => $balances->pluck('stock_location_id')->unique()->count(),
                'sku_count' => $balances->pluck('product_variant_id')->unique()->count(),
                'total_units' => $balances->sum('quantity_on_hand'),
                'zero_stock_count' => $balances->where('quantity_on_hand', '<=', 0)->count(),
                'estimated_cost_value' => $balances->sum(function ($balance) {
                    return (float) $balance->quantity_on_hand * (float) ($balance->productVariant?->cost_price ?? 0);
                }),
                'estimated_retail_value' => $balances->sum(function ($balance) {
                    return (float) $balance->quantity_on_hand * (float) ($balance->productVariant?->selling_price ?? 0);
                }),
                'balances' => $balances,
            ],
        ]);
    }

    public function procurementReport(Request $request)
    {
        $this->authorizeAction($request, 'view reports');

        $this->validateDateRange($request);
        $ordersQuery = PurchaseOrder::with(['supplier', 'store']);
        $paymentsQuery = SupplierPayment::query();
        $this->applyDateRange($ordersQuery, $request, 'order_date');
        $this->applyDateRange($paymentsQuery, $request, 'payment_date');
        $orders = $ordersQuery->get();
        $payments = $paymentsQuery->get();
        $suppliers = Supplier::query()->get();

        return response()->json([
            'message' => 'Procurement report retrieved successfully',
            'data' => [
                'purchase_order_count' => $orders->count(),
                'purchase_order_total' => $orders->sum('grand_total'),
                'open_purchase_orders' => $orders->whereIn('status', ['pending', 'approved', 'partially_received'])->count(),
                'supplier_payments_total' => $payments->sum('amount'),
                'outstanding_payables' => $suppliers->sum('current_balance'),
                'orders' => $orders,
                'payments' => $payments,
            ],
        ]);
    }

    public function financialReport(Request $request)
    {
        $this->authorizeAction($request, 'view reports');

        $this->validateDateRange($request);
        $salesQuery = Sale::query()->where('status', 'completed');
        $paymentsQuery = SupplierPayment::query();
        $this->applyDateRange($salesQuery, $request, 'created_at');
        $this->applyDateRange($paymentsQuery, $request, 'payment_date');

        $sales = $salesQuery->get();
        $payments = $paymentsQuery->get();

        $revenue = $sales->sum('grand_total');
        $supplierPayments = $payments->sum('amount');

        return response()->json([
            'message' => 'Financial report retrieved successfully',
            'data' => [
                'sales_count' => $sales->count(),
                'revenue' => $revenue,
                'discounts' => $sales->sum('discount_total'),
                'tax' => $sales->sum('tax_total'),
                'supplier_payments' => $supplierPayments,
                'net_cash_movement' => $revenue - $supplierPayments,
                'outstanding_payables' => Supplier::query()->sum('current_balance'),
            ],
        ]);
    }

    /**
     * Date filters are optional, but when supplied they must be valid and ordered.
     * Inventory and low-stock reports use the balance updated_at timestamp: they
     * describe balances touched during the selected period, not historical snapshots.
     */
    private function validateDateRange(Request $request): void
    {
        $request->validate([
            'start_date' => ['nullable', 'date'],
            'end_date' => ['nullable', 'date', 'after_or_equal:start_date'],
        ]);
    }

    private function applyDateRange($query, Request $request, string $column): void
    {
        if ($request->filled('start_date')) {
            $query->whereDate($column, '>=', $request->start_date);
        }

        if ($request->filled('end_date')) {
            $query->whereDate($column, '<=', $request->end_date);
        }
    }

    private function authorizeAction(Request $request, string $permission): void
    {
        $user = app(AuthController::class)->authenticatedUser($request);

        abort_unless($user, 401, 'Unauthenticated.');
        abort_unless($user->can($permission), 403, 'You do not have permission to perform this action.');
    }
}
