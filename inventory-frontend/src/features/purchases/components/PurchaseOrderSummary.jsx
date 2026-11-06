const money = (value) =>
  Number(value || 0).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export default function PurchaseOrderSummary({
  items = [],
  discount = 0,
  tax = 0,
  grandTotal,
}) {
  const subtotal = items.reduce((sum, item) => {
    return (
      sum +
      Number(item.quantity_ordered || item.quantity || 0) *
        Number(item.unit_cost || 0)
    );
  }, 0);

  const total =
    grandTotal == null
      ? Math.max(0, subtotal - Number(discount || 0) + Number(tax || 0))
      : Number(grandTotal);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h3 className="font-bold text-slate-900">Order summary</h3>

      <div className="mt-4 space-y-3 text-sm">
        <div className="flex justify-between text-slate-500">
          <span>Estimated subtotal</span>
          <span>{money(subtotal)}</span>
        </div>

        <div className="flex justify-between text-slate-500">
          <span>Discount</span>
          <span>{money(discount)}</span>
        </div>

        <div className="flex justify-between text-slate-500">
          <span>Tax</span>
          <span>{money(tax)}</span>
        </div>

        <div className="flex justify-between border-t border-slate-100 pt-3 font-bold text-slate-900">
          <span>Estimated total</span>
          <span className="text-quantum">{money(total)}</span>
        </div>
      </div>

      <p className="mt-3 text-xs text-slate-400">
        Final totals are calculated and validated by the Laravel API.
      </p>
    </div>
  );
}
