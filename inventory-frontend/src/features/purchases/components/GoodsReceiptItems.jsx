export default function GoodsReceiptItems({
  items = [],
  onChange,
  readOnly = false,
}) {
  const setQuantity = (index, value) => {
    onChange(
      items.map((item, i) =>
        i === index
          ? {
              ...item,
              quantity_received_now: value,
            }
          : item,
      ),
    );
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 p-5">
        <h3 className="font-bold text-slate-900">Items to receive</h3>

        <p className="text-sm text-slate-500">
          Receive all or part of each outstanding PO quantity.
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-190 text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              {[
                "Product variant",
                "Ordered",
                "Previously received",
                "Remaining",
                "Receive now",
              ].map((heading) => (
                <th key={heading} className="px-5 py-3">
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {items.map((item, index) => {
              const remaining =
                item.remaining_quantity ??
                Math.max(
                  0,
                  Number(item.quantity_ordered) -
                    Number(item.quantity_received || 0),
                );

              return (
                <tr key={item.purchase_order_item_id || item.id || index}>
                  <td className="px-5 py-4 font-semibold text-slate-800">
                    {item.product_variant?.product?.name ||
                      item.product_variant?.name ||
                      item.variant_name ||
                      `Variant #${item.product_variant_id}`}
                  </td>

                  <td className="px-5 py-4">{item.quantity_ordered}</td>

                  <td className="px-5 py-4">{item.quantity_received || 0}</td>

                  <td className="px-5 py-4 font-semibold text-quantum">
                    {remaining}
                  </td>

                  <td className="px-5 py-3">
                    <input
                      readOnly={readOnly}
                      disabled={readOnly}
                      type="number"
                      min="0"
                      max={remaining}
                      step="0.001"
                      value={item.quantity_received_now ?? 0}
                      onChange={(event) =>
                        setQuantity(index, event.target.value)
                      }
                      className="w-32 rounded-lg border border-slate-200 px-3 py-2 disabled:bg-slate-50"
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
