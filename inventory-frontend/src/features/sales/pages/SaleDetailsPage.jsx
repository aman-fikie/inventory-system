import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Printer,
  RotateCcw,
  XCircle,
} from "lucide-react";

import salesService from "../salesService";
import { formatCurrency, formatDate } from "../../../utils/format";
import usePermission from "../../../hooks/usePermission";

const STATUS_STYLES = {
  completed: "bg-green-100 text-green-700",
  voided: "bg-red-100 text-red-700",
  returned: "bg-orange-100 text-orange-700",
};

export default function SaleDetailsPage() {
  const { id } = useParams();
  const { can } = usePermission();

  const [sale, setSale] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [actionSuccess, setActionSuccess] = useState("");
  const [saving, setSaving] = useState(false);

  // Return modal state
  const [showReturn, setShowReturn] = useState(false);
  const [returnQtys, setReturnQtys] = useState({});
  const [returnNotes, setReturnNotes] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const result = await salesService.getSale(id);
      setSale(result);
      // Pre-fill return quantities with 0
      const qtys = {};
      (result?.items || []).forEach((item) => { qtys[item.id] = ""; });
      setReturnQtys(qtys);
    } catch (requestError) {
      setError(requestError?.response?.data?.message || "Unable to load sale.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [id]);

  const handleVoid = async () => {
    if (!window.confirm("Void this sale? Stock will be restored.")) return;
    setSaving(true);
    setActionError("");
    setActionSuccess("");
    try {
      await salesService.voidSale(id);
      setActionSuccess("Sale voided successfully. Stock has been restored.");
      load();
    } catch (requestError) {
      setActionError(requestError?.response?.data?.message || "Unable to void sale.");
    } finally {
      setSaving(false);
    }
  };

  const handleReturn = async (event) => {
    event.preventDefault();
    const returnItems = Object.entries(returnQtys)
      .filter(([, qty]) => qty && Number(qty) > 0)
      .map(([saleItemId, qty]) => ({
        sale_item_id: Number(saleItemId),
        quantity: Number(qty),
      }));

    if (returnItems.length === 0) {
      setActionError("Enter a return quantity for at least one item.");
      return;
    }

    setSaving(true);
    setActionError("");
    setActionSuccess("");
    try {
      await salesService.returnSale(id, { items: returnItems, notes: returnNotes });
      setActionSuccess("Return posted successfully. Stock has been restored.");
      setShowReturn(false);
      load();
    } catch (requestError) {
      setActionError(requestError?.response?.data?.message || "Unable to post return.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-quantum border-t-transparent" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        {error}
      </div>
    );
  }

  if (!sale) return null;

  const canVoid = sale.status === "completed" && can("cancel sales");
  const canReturn = sale.status === "completed" && can("cancel sales");

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Back */}
      <Link
        to="/dashboard/sales"
        className="inline-flex items-center gap-2 text-sm font-semibold text-quantum hover:underline"
      >
        <ArrowLeft size={16} />
        Back to Sales
      </Link>

      {/* Page header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <h1 className="text-2xl font-bold text-ink">{sale.invoice_number}</h1>
          <p className="mt-1 text-sm text-slate-500">
            {formatDate(sale.created_at)} · {sale.user?.name || "Unknown cashier"}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
              STATUS_STYLES[sale.status] || "bg-slate-100 text-slate-600"
            }`}
          >
            {sale.status === "completed" && <CheckCircle2 size={12} className="mr-1 inline" />}
            {sale.status === "voided" && <XCircle size={12} className="mr-1 inline" />}
            {sale.status}
          </span>

          {canVoid && (
            <button
              onClick={handleVoid}
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-100 disabled:opacity-60"
            >
              <XCircle size={15} />
              Void Sale
            </button>
          )}

          {canReturn && (
            <button
              onClick={() => setShowReturn(!showReturn)}
              className="inline-flex items-center gap-2 rounded-xl border border-orange-200 bg-orange-50 px-4 py-2 text-sm font-semibold text-orange-600 hover:bg-orange-100"
            >
              <RotateCcw size={15} />
              Return Items
            </button>
          )}

          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-ink hover:bg-slate-50"
          >
            <Printer size={15} />
            Print
          </button>
        </div>
      </div>

      {actionSuccess && (
        <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          {actionSuccess}
        </div>
      )}

      {actionError && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          {actionError}
        </div>
      )}

      {/* Return form */}
      {showReturn && (
        <form
          onSubmit={handleReturn}
          className="rounded-2xl border border-orange-200 bg-orange-50/40 p-5 shadow-sm"
        >
          <h3 className="mb-4 font-semibold text-ink">Enter Return Quantities</h3>
          <div className="space-y-3">
            {(sale.items || []).map((item) => {
              const remaining =
                Number(item.quantity) - Number(item.quantity_returned || 0);
              return (
                <div
                  key={item.id}
                  className="flex items-center gap-4 rounded-xl bg-white p-3"
                >
                  <div className="flex-1">
                    <p className="text-sm font-medium text-ink">
                      {item.product_variant?.product?.name || "—"}
                    </p>
                    <p className="text-xs text-slate-500">
                      {item.product_variant?.variant_name || "—"} · Sold: {item.quantity} · Remaining: {remaining}
                    </p>
                  </div>
                  <input
                    type="number"
                    min="0"
                    max={remaining}
                    step="0.001"
                    placeholder="0"
                    value={returnQtys[item.id] || ""}
                    onChange={(e) =>
                      setReturnQtys((prev) => ({ ...prev, [item.id]: e.target.value }))
                    }
                    className="w-24 rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-quantum"
                  />
                </div>
              );
            })}
          </div>

          <label className="mt-4 block text-sm font-medium text-ink">
            Return Notes
            <textarea
              value={returnNotes}
              onChange={(e) => setReturnNotes(e.target.value)}
              rows={2}
              className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-quantum"
            />
          </label>

          <div className="mt-4 flex gap-3">
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-quantum px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {saving ? "Posting…" : "Post Return"}
            </button>
            <button
              type="button"
              onClick={() => setShowReturn(false)}
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-ink hover:bg-slate-50"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Customer & Register */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Customer</p>
          <p className="mt-2 font-semibold text-ink">
            {sale.customer?.name || "Walk-in Customer"}
          </p>
          {sale.customer?.phone && (
            <p className="mt-1 text-sm text-slate-500">{sale.customer.phone}</p>
          )}
        </div>

        <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Register</p>
          <p className="mt-2 font-semibold text-ink">
            {sale.pos_session?.register?.name || "—"}
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {sale.pos_session?.register?.store?.name || "—"}
          </p>
        </div>

        <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Cashier</p>
          <p className="mt-2 font-semibold text-ink">{sale.user?.name || "—"}</p>
        </div>
      </div>

      {/* Sale items */}
      <div className="overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="font-semibold text-ink">Items Sold</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Product</th>
                <th className="px-5 py-3">Variant</th>
                <th className="px-5 py-3">Unit Price</th>
                <th className="px-5 py-3">Qty</th>
                <th className="px-5 py-3">Returned</th>
                <th className="px-5 py-3">Discount</th>
                <th className="px-5 py-3 text-right">Subtotal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(sale.items || []).map((item) => (
                <tr key={item.id} className="hover:bg-slate-50">
                  <td className="px-5 py-4 font-medium text-ink">
                    {item.product_variant?.product?.name || "—"}
                  </td>
                  <td className="px-5 py-4 text-slate-600">
                    {item.product_variant?.variant_name || "—"}
                  </td>
                  <td className="px-5 py-4 text-slate-600">
                    {formatCurrency(item.unit_price)}
                  </td>
                  <td className="px-5 py-4 font-semibold text-ink">
                    {Number(item.quantity)}
                  </td>
                  <td className="px-5 py-4 text-orange-600">
                    {Number(item.quantity_returned || 0) > 0
                      ? Number(item.quantity_returned)
                      : "—"}
                  </td>
                  <td className="px-5 py-4 text-slate-600">
                    {Number(item.discount) > 0 ? formatCurrency(item.discount) : "—"}
                  </td>
                  <td className="px-5 py-4 text-right font-semibold text-ink">
                    {formatCurrency(item.subtotal)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Totals & Payments */}
      <div className="grid gap-4 sm:grid-cols-2">
        {/* Totals */}
        <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
          <h3 className="mb-4 font-semibold text-ink">Order Summary</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span>{formatCurrency(sale.subtotal)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Discount</span>
              <span className="text-red-600">– {formatCurrency(sale.discount_total)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Tax</span>
              <span>{formatCurrency(sale.tax_total)}</span>
            </div>
            <div className="flex justify-between border-t border-slate-100 pt-2 font-bold text-ink">
              <span>Grand Total</span>
              <span>{formatCurrency(sale.grand_total)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Amount Paid</span>
              <span>{formatCurrency(sale.amount_paid)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Change Due</span>
              <span>{formatCurrency(sale.change_due)}</span>
            </div>
          </div>
        </div>

        {/* Payments */}
        <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
          <h3 className="mb-4 font-semibold text-ink">Payments</h3>
          <div className="space-y-2">
            {(sale.payments || []).map((payment) => (
              <div key={payment.id} className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
                <div>
                  <p className="text-sm font-medium capitalize text-ink">
                    {payment.payment_method?.replace("_", " ")}
                  </p>
                  {payment.reference_number && (
                    <p className="text-xs text-slate-500">Ref: {payment.reference_number}</p>
                  )}
                </div>
                <span className="font-semibold text-ink">
                  {formatCurrency(payment.amount)}
                </span>
              </div>
            ))}
            {(sale.payments || []).length === 0 && (
              <p className="text-sm text-slate-500">No payment records.</p>
            )}
          </div>
        </div>
      </div>

      {sale.notes && (
        <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
          <h3 className="mb-2 font-semibold text-ink">Notes</h3>
          <p className="whitespace-pre-wrap text-sm text-slate-600">{sale.notes}</p>
        </div>
      )}
    </div>
  );
}
