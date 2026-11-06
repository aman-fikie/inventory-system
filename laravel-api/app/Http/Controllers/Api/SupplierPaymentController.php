<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\PurchaseOrder;
use App\Models\Supplier;
use App\Models\SupplierPayment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class SupplierPaymentController extends Controller
{
    private function authorizeAction(
        Request $request,
        string $permission
    ): void {
        $user = app(AuthController::class)
            ->authenticatedUser($request);

        abort_unless($user, 401, 'Unauthenticated.');

        abort_unless(
            $user->can($permission),
            403,
            'You do not have permission to perform this action.'
        );
    }

    /**
     * GET /api/supplier-payments
     */
    public function index(Request $request)
    {
        $this->authorizeAction($request, 'view purchases');

        $query = SupplierPayment::with([
            'supplier',
            'purchaseOrder',
        ]);

        if ($request->filled('supplier_id')) {
            $query->where(
                'supplier_id',
                $request->supplier_id
            );
        }

        if ($request->filled('purchase_order_id')) {
            $query->where(
                'purchase_order_id',
                $request->purchase_order_id
            );
        }

        if ($request->filled('payment_method')) {
            $query->where(
                'payment_method',
                $request->payment_method
            );
        }

        if ($request->filled('start_date')) {
            $query->whereDate(
                'payment_date',
                '>=',
                $request->start_date
            );
        }

        if ($request->filled('end_date')) {
            $query->whereDate(
                'payment_date',
                '<=',
                $request->end_date
            );
        }

        $payments = $query
            ->latest('payment_date')
            ->paginate($request->integer('per_page', 15));

        return response()->json([
            'message' => 'Supplier payments retrieved successfully.',
            'data' => $payments,
        ]);
    }

    /**
     * GET /api/supplier-payments/{id}
     */
    public function show(Request $request, string $id)
    {
        $this->authorizeAction($request, 'view purchases');

        $payment = SupplierPayment::with([
            'supplier',
            'purchaseOrder',
        ])->find($id);

        if (! $payment) {
            return response()->json([
                'message' => 'Supplier payment not found.',
            ], 404);
        }

        return response()->json([
            'message' => 'Supplier payment retrieved successfully.',
            'data' => $payment,
        ]);
    }

    /**
     * POST /api/supplier-payments
     */
    public function store(Request $request)
    {
        $this->authorizeAction($request, 'create purchases');

        $validated = $request->validate([
            'supplier_id' => [
                'required',
                'integer',
                'exists:suppliers,id',
            ],

            'purchase_order_id' => [
                'nullable',
                'integer',
                'exists:purchase_orders,id',
            ],

            'payment_reference' => [
                'nullable',
                'string',
                'max:50',
                'unique:supplier_payments,payment_reference',
            ],

            'amount' => [
                'required',
                'numeric',
                'gt:0',
            ],

            'payment_method' => [
                'required',
                'string',
                'in:cash,bank_transfer,check',
            ],

            'payment_date' => [
                'required',
                'date',
            ],

            'notes' => [
                'nullable',
                'string',
            ],
        ]);

        $payment = DB::transaction(function () use ($validated) {
            /*
             * Lock supplier to prevent simultaneous payments
             * from producing incorrect balances.
             */
            $supplier = Supplier::whereKey(
                $validated['supplier_id']
            )->lockForUpdate()->firstOrFail();

            /*
             * Verify optional PO belongs to selected supplier.
             */
            if (! empty($validated['purchase_order_id'])) {
                $order = PurchaseOrder::find(
                    $validated['purchase_order_id']
                );

                if (
                    ! $order ||
                    (int) $order->supplier_id !== (int) $supplier->id
                ) {
                    throw ValidationException::withMessages([
                        'purchase_order_id' => [
                            'The selected purchase order does not belong to this supplier.',
                        ],
                    ]);
                }
            }

            $amount = (float) $validated['amount'];

            $currentBalance = (float) $supplier->current_balance;

            /*
             * Do not allow payment above outstanding balance.
             */
            if ($amount > $currentBalance + 0.000001) {
                throw ValidationException::withMessages([
                    'amount' => [
                        'Payment cannot exceed the supplier outstanding balance of ' .
                            number_format($currentBalance, 2) . '.',
                    ],
                ]);
            }

            /*
             * Create supplier payment record.
             */
            $payment = SupplierPayment::create([
                'supplier_id' => $supplier->id,
                'purchase_order_id' =>
                $validated['purchase_order_id'] ?? null,
                'payment_reference' =>
                $validated['payment_reference'] ?? null,
                'amount' => $amount,
                'payment_method' =>
                $validated['payment_method'],
                'payment_date' =>
                $validated['payment_date'],
                'notes' => $validated['notes'] ?? null,
            ]);

            /*
             * Reduce supplier outstanding balance.
             */
            $supplier->current_balance =
                $currentBalance - $amount;

            $supplier->save();

            return $payment;
        });

        return response()->json([
            'message' => 'Supplier payment recorded successfully.',
            'data' => $payment->load([
                'supplier',
                'purchaseOrder',
            ]),
        ], 201);
    }
}
