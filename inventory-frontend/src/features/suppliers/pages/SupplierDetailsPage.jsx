import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import {
  ArrowLeft,
  Pencil,
  Mail,
  Phone,
  MapPin,
  Wallet,
  ShoppingCart,
} from "lucide-react";

import { fetchSupplierById, clearSelectedSupplier } from "../supplierSlice";

const formatMoney = (value) =>
  Number(value || 0).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export default function SupplierDetailsPage() {
  const { id } = useParams();
  const dispatch = useDispatch();

  const { selectedSupplier, detailsLoading, detailsError } = useSelector(
    (state) => state.suppliers,
  );

  useEffect(() => {
    dispatch(clearSelectedSupplier());
    dispatch(fetchSupplierById(id));

    return () => {
      dispatch(clearSelectedSupplier());
    };
  }, [dispatch, id]);

  if (detailsLoading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500">
        Loading supplier details...
      </div>
    );
  }

  if (!selectedSupplier) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-red-700">
        {detailsError || "Supplier not found."}

        <div className="mt-4">
          <Link to="/dashboard/suppliers" className="font-semibold underline">
            Return to suppliers
          </Link>
        </div>
      </div>
    );
  }

  const supplier = selectedSupplier;

  const purchaseOrders = supplier.purchase_orders || [];
  const payments = supplier.supplier_payments || [];

  return (
    <div className="space-y-6">
      {/* Heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <Link
            to="/dashboard/suppliers"
            className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:underline"
          >
            <ArrowLeft size={16} />
            Back to suppliers
          </Link>

          <h1 className="mt-3 text-2xl font-bold text-slate-900">
            {supplier.name}
          </h1>

          <span
            className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
              supplier.is_active
                ? "bg-green-100 text-green-700"
                : "bg-slate-100 text-slate-600"
            }`}
          >
            {supplier.is_active ? "Active" : "Inactive"}
          </span>
        </div>

        <Link
          to={`/dashboard/suppliers/${supplier.id}/edit`}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-quantum px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <Pencil size={17} />
          Edit Supplier
        </Link>
      </div>

      {/* Financial summary */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Opening balance</p>

          <p className="mt-2 text-2xl font-bold text-slate-900">
            {formatMoney(supplier.opening_balance)}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Current balance</p>

          <p className="mt-2 text-2xl font-bold text-quantum">
            {formatMoney(supplier.current_balance)}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Purchase orders</p>

          <p className="mt-2 text-2xl font-bold text-slate-900">
            {purchaseOrders.length}
          </p>
        </div>
      </div>

      {/* Contact information */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-bold text-slate-900">
          Contact Information
        </h2>

        <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="flex items-start gap-3">
            <Phone size={20} className="text-blue-600" />

            <div>
              <p className="text-xs text-slate-500">Phone</p>

              <p className="mt-1 text-sm font-medium text-slate-800">
                {supplier.phone || "Not provided"}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Mail size={20} className="text-blue-600" />

            <div>
              <p className="text-xs text-slate-500">Email</p>

              <p className="mt-1 text-sm font-medium text-slate-800">
                {supplier.email || "Not provided"}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <MapPin size={20} className="text-blue-600" />

            <div>
              <p className="text-xs text-slate-500">Address</p>

              <p className="mt-1 text-sm font-medium text-slate-800">
                {supplier.address || "Not provided"}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <ShoppingCart size={20} className="text-blue-600" />

            <div>
              <p className="text-xs text-slate-500">Contact person</p>

              <p className="mt-1 text-sm font-medium text-slate-800">
                {supplier.contact_person || "Not provided"}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Purchase order history */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-bold text-slate-900">
          Purchase Order History
        </h2>

        {purchaseOrders.length === 0 ? (
          <p className="mt-5 text-sm text-slate-500">
            No purchase orders found for this supplier.
          </p>
        ) : (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-162.5 text-left text-sm">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="p-3">PO number</th>
                  <th className="p-3">Order date</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Grand total</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {purchaseOrders.map((order) => (
                  <tr key={order.id}>
                    <td className="p-3 font-medium text-slate-800">
                      {order.po_number || `PO-${order.id}`}
                    </td>

                    <td className="p-3 text-slate-600">
                      {order.order_date || "—"}
                    </td>

                    <td className="p-3 text-slate-600">
                      {order.status || "—"}
                    </td>

                    <td className="p-3 font-semibold text-slate-800">
                      {formatMoney(order.grand_total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Supplier payment history */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-center gap-2">
          <Wallet size={20} className="text-blue-600" />

          <h2 className="text-lg font-bold text-slate-900">
            Supplier Payment History
          </h2>
        </div>

        {payments.length === 0 ? (
          <p className="mt-5 text-sm text-slate-500">
            No supplier payments recorded.
          </p>
        ) : (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-162.5 text-left text-sm">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="p-3">Reference</th>
                  <th className="p-3">Payment date</th>
                  <th className="p-3">Payment method</th>
                  <th className="p-3">Amount</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {payments.map((payment) => (
                  <tr key={payment.id}>
                    <td className="p-3 text-slate-700">
                      {payment.payment_reference || "—"}
                    </td>

                    <td className="p-3 text-slate-600">
                      {payment.payment_date || "—"}
                    </td>

                    <td className="p-3 text-slate-600">
                      {payment.payment_method || "—"}
                    </td>

                    <td className="p-3 font-semibold text-slate-800">
                      {formatMoney(payment.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
