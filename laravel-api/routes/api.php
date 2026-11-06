<?php

use App\Http\Controllers\Api\AdminUserController;
use App\Http\Controllers\Api\AuthController;
// Controllers
use App\Http\Controllers\Api\BrandController;
use App\Http\Controllers\Api\CustomerController;
use App\Http\Controllers\Api\GoodsReceiptController;
use App\Http\Controllers\Api\PosSessionController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\ProductVariantController;
use App\Http\Controllers\Api\PurchaseOrderController;
use App\Http\Controllers\Api\RegisterController;
use App\Http\Controllers\Api\ReportController;
use App\Http\Controllers\Api\SaleController;
use App\Http\Controllers\Api\StockBalanceController;
use App\Http\Controllers\Api\StockLocationController;
use App\Http\Controllers\Api\StockTransactionController;
use App\Http\Controllers\Api\StoreController;
use App\Http\Controllers\Api\SupplierController;
use App\Http\Controllers\Api\SupplierPaymentController;
use App\Http\Controllers\Api\UnitController;
use App\Http\Controllers\CategoryController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Authentication
|--------------------------------------------------------------------------
*/

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

Route::get('/me', [AuthController::class, 'me']);
Route::post('/logout', [AuthController::class, 'logout']);

/*
|--------------------------------------------------------------------------
| Catalog Management
|--------------------------------------------------------------------------
*/

// Categories
Route::apiResource('categories', CategoryController::class);

// Products
Route::apiResource('products', ProductController::class);

// Brands
Route::apiResource('brands', BrandController::class);

// Units
Route::apiResource('units', UnitController::class);

// Product Variants
Route::apiResource('product-variants', ProductVariantController::class);

/*
|--------------------------------------------------------------------------
| Supplier Management
|--------------------------------------------------------------------------
*/

Route::apiResource('suppliers', SupplierController::class);

/*
|--------------------------------------------------------------------------
| Purchase Order Management
|--------------------------------------------------------------------------
*/

// Purchase Order CRUD
Route::apiResource('purchase-orders', PurchaseOrderController::class);

// Approve a pending Purchase Order
Route::post(
    'purchase-orders/{id}/approve',
    [PurchaseOrderController::class, 'approve']
);

/*
|--------------------------------------------------------------------------
| Goods Received Notes (GRN)
|--------------------------------------------------------------------------
*/

// List all goods receipts
Route::get(
    'goods-receipts',
    [GoodsReceiptController::class, 'index']
);

// Create a GRN draft
Route::post(
    'goods-receipts',
    [GoodsReceiptController::class, 'store']
);

// View a specific GRN
Route::get(
    'goods-receipts/{id}',
    [GoodsReceiptController::class, 'show']
);

// Load outstanding quantities from an approved Purchase Order
Route::get(
    'purchase-orders/{id}/receivable-items',
    [PurchaseOrderController::class, 'receivableItems']
);

// Post a GRN and update stock balances
Route::post(
    'goods-receipts/{id}/post',
    [GoodsReceiptController::class, 'post']
);

/*
|--------------------------------------------------------------------------
| Supplier Payments
|--------------------------------------------------------------------------
*/

// List supplier payments
Route::get(
    'supplier-payments',
    [SupplierPaymentController::class, 'index']
);

// Create a supplier payment
Route::post(
    'supplier-payments',
    [SupplierPaymentController::class, 'store']
);

// View a specific supplier payment
Route::get(
    'supplier-payments/{id}',
    [SupplierPaymentController::class, 'show']
);

/*
|--------------------------------------------------------------------------
| Inventory Management
|--------------------------------------------------------------------------
*/

// Stock Locations
Route::apiResource('stock-locations', StockLocationController::class);

// Stock Balances
Route::apiResource('stock-balances', StockBalanceController::class);

Route::get('stock-transactions', [StockTransactionController::class, 'index']);
Route::get('stock-transactions/{id}', [StockTransactionController::class, 'show']);
Route::post('stock-adjustments', [StockTransactionController::class, 'adjust']);
Route::post('stock-transfers', [StockTransactionController::class, 'transfer']);

// Stores
Route::apiResource('stores', StoreController::class);

/*
|--------------------------------------------------------------------------
| Customer Management
|--------------------------------------------------------------------------
*/

Route::apiResource('customers', CustomerController::class);

/*
|--------------------------------------------------------------------------
| Registers and POS Sessions
|--------------------------------------------------------------------------
*/

// Registers
Route::apiResource('registers', RegisterController::class);

// POS Sessions
Route::apiResource('pos-sessions', PosSessionController::class)
    ->except(['update', 'destroy']);

// Close a POS session
Route::post(
    'pos-sessions/{id}/close',
    [PosSessionController::class, 'closeSession']
);

/*
|--------------------------------------------------------------------------
| Sales Management
|--------------------------------------------------------------------------
*/

Route::apiResource('sales', SaleController::class)
    ->except(['update', 'destroy']);

Route::post('sales/{id}/void', [SaleController::class, 'voidSale']);
Route::post('sales/{id}/return', [SaleController::class, 'returnSale']);

Route::get('admin/users', [AdminUserController::class, 'index']);
Route::post('admin/users', [AdminUserController::class, 'store']);
Route::get('admin/users/{user}', [AdminUserController::class, 'show']);
Route::patch('admin/users/{user}', [AdminUserController::class, 'update']);
Route::get('admin/roles', [AdminUserController::class, 'roles']);

/*
|--------------------------------------------------------------------------
| Reports
|--------------------------------------------------------------------------
*/

Route::prefix('reports')->group(function () {

    Route::get(
        'sales',
        [ReportController::class, 'salesReport']
    );

    Route::get(
        'low-stock',
        [ReportController::class, 'lowStockReport']
    );

    Route::get(
        'cash-reconciliation',
        [ReportController::class, 'cashReconciliationReport']
    );

    Route::get(
        'inventory',
        [ReportController::class, 'inventoryReport']
    );

    Route::get(
        'procurement',
        [ReportController::class, 'procurementReport']
    );

    Route::get(
        'financial',
        [ReportController::class, 'financialReport']
    );
});
