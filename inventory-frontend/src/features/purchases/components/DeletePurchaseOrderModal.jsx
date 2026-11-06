import { AlertTriangle } from "lucide-react";

export default function DeletePurchaseOrderModal({
  order,
  onCancel,
  onConfirm,
  loading,
}) {
  if (!order) return null;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/40 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
          <AlertTriangle />
        </div>

        <h3 className="text-lg font-bold text-slate-900">
          Delete purchase order?
        </h3>

        <p className="mt-2 text-sm text-slate-500">
          This will delete {order.po_number || `PO-${order.id}`}. This action
          cannot be undone.
        </p>

        <div className="mt-6 flex justify-end gap-3">
          <button
            onClick={onCancel}
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold"
          >
            Cancel
          </button>

          <button
            disabled={loading}
            onClick={onConfirm}
            className="rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
          >
            {loading ? "Deleting…" : "Delete order"}
          </button>
        </div>
      </div>
    </div>
  );
}
