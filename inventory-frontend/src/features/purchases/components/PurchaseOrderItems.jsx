import { Plus, Trash2 } from "lucide-react";

export default function PurchaseOrderItems({
  items,
  variants,
  onChange,
  disabled = false,
}) {
  const update = (index, field, value) => {
    onChange(
      items.map((row, i) => (i === index ? { ...row, [field]: value } : row)),
    );
  };

  const add = () => {
    onChange([
      ...items,
      {
        product_variant_id: "",
        quantity_ordered: 1,
        unit_cost: 0,
      },
    ]);
  };

  const remove = (index) => {
    onChange(items.filter((_, i) => i !== index));
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="font-bold text-slate-900">Order items</h3>

          <p className="text-sm text-slate-500">
            Choose product variants and quantities.
          </p>
        </div>

        <button
          type="button"
          disabled={disabled}
          onClick={add}
          className="inline-flex items-center gap-2 rounded-xl bg-ice px-3 py-2 text-sm font-semibold text-quantum hover:bg-blue-100 disabled:opacity-50"
        >
          <Plus size={16} />
          Add item
        </button>
      </div>

      <div className="space-y-3">
        {items.map((item, index) => (
          <div
            key={index}
            className="grid gap-3 rounded-xl bg-slate-50 p-3 md:grid-cols-[minmax(0,2fr)_1fr_1fr_auto]"
          >
            <label className="text-xs font-semibold text-slate-600">
              Product variant
              <select
                disabled={disabled}
                required
                value={item.product_variant_id}
                onChange={(e) =>
                  update(index, "product_variant_id", e.target.value)
                }
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm"
              >
                <option value="">Select variant</option>

                {variants.map((variant) => (
                  <option key={variant.id} value={variant.id}>
                    {variant.product?.name ||
                      variant.name ||
                      `Variant #${variant.id}`}

                    {variant.variant_name ? ` — ${variant.variant_name}` : ""}

                    {variant.sku ? ` (${variant.sku})` : ""}
                  </option>
                ))}
              </select>
            </label>

            <label className="text-xs font-semibold text-slate-600">
              Quantity
              <input
                disabled={disabled}
                required
                min="0.001"
                step="0.001"
                type="number"
                value={item.quantity_ordered}
                onChange={(e) =>
                  update(index, "quantity_ordered", e.target.value)
                }
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm"
              />
            </label>

            <label className="text-xs font-semibold text-slate-600">
              Unit cost
              <input
                disabled={disabled}
                required
                min="0"
                step="0.01"
                type="number"
                value={item.unit_cost}
                onChange={(e) => update(index, "unit_cost", e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm"
              />
            </label>

            <button
              type="button"
              disabled={disabled || items.length === 1}
              onClick={() => remove(index)}
              aria-label="Remove item"
              className="mt-5 rounded-lg p-2 text-rose-500 hover:bg-rose-50 disabled:opacity-30"
            >
              <Trash2 size={18} />
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
