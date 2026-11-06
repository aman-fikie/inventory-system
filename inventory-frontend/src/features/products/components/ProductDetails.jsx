import { Link } from "react-router-dom";
import { Pencil, Package, Layers3, Tag, Barcode } from "lucide-react";

export default function ProductDetails({ product }) {
  if (!product) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <Package size={36} className="mx-auto text-slate-300" />
        <p className="mt-3 text-sm text-slate-500">
          Product information is unavailable.
        </p>
      </div>
    );
  }

  const fields = [
    {
      label: "Product code",
      value: product.product_code,
    },
    {
      label: "Slug",
      value: product.slug,
    },
    {
      label: "Category",
      value: product.category?.name,
    },
    {
      label: "Brand",
      value: product.brand?.name,
    },
    {
      label: "Base unit",
      value: product.base_unit?.name ?? product.baseUnit?.name,
    },
    {
      label: "Status",
      value: product.status,
    },
    {
      label: "Inventory tracking",
      value: product.track_inventory ? "Enabled" : "Disabled",
    },
    {
      label: "Sellable",
      value: product.is_sellable ? "Yes" : "No",
    },
  ];

  const variants = Array.isArray(product.variants) ? product.variants : [];

  return (
    <div className="space-y-6">
      {/* Product Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-quantum">
            <Package size={30} />
          </div>

          <div>
            <h2 className="text-xl font-bold text-slate-900">{product.name}</h2>

            <p className="mt-1 text-sm text-slate-500">
              Product ID: {product.id}
            </p>

            {product.product_code && (
              <p className="mt-1 font-mono text-xs text-slate-400">
                {product.product_code}
              </p>
            )}
          </div>
        </div>

        <Link
          to={`/dashboard/products/${product.id}/edit`}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-quantum px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          <Pencil size={16} />
          Edit product
        </Link>
      </div>

      {/* Product Information */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center gap-2">
          <Tag size={19} className="text-quantum" />
          <h3 className="font-semibold text-slate-900">Product information</h3>
        </div>

        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {fields.map(({ label, value }) => (
            <div key={label}>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                {label}
              </p>

              <p className="mt-1 text-sm font-medium capitalize text-slate-800">
                {value === null || value === undefined || value === ""
                  ? "—"
                  : String(value)}
              </p>
            </div>
          ))}
        </div>

        {/* Description */}
        <div className="mt-6 border-t border-slate-100 pt-5">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
            Description
          </p>

          <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">
            {product.description || "No description provided."}
          </p>
        </div>
      </section>

      {/* Product Variants */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-2">
            <Layers3 size={20} className="text-quantum" />

            <div>
              <h3 className="font-semibold text-slate-900">Product variants</h3>

              <p className="mt-1 text-xs text-slate-500">
                Available product variations and their prices.
              </p>
            </div>
          </div>

          <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-quantum">
            {variants.length} {variants.length === 1 ? "Variant" : "Variants"}
          </span>
        </div>

        {variants.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-700px text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-4">Variant</th>
                  <th className="px-5 py-4">SKU</th>
                  <th className="px-5 py-4">Cost price</th>
                  <th className="px-5 py-4">Selling price</th>
                  <th className="px-5 py-4">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {variants.map((variant) => (
                  <tr key={variant.id} className="transition hover:bg-slate-50">
                    <td className="px-5 py-4">
                      <div className="font-medium text-slate-800">
                        {variant.variant_name || "Unnamed variant"}
                      </div>

                      {variant.barcode && (
                        <div className="mt-1 flex items-center gap-1 font-mono text-xs text-slate-400">
                          <Barcode size={13} />
                          {variant.barcode}
                        </div>
                      )}
                    </td>

                    <td className="px-5 py-4 font-mono text-xs text-slate-600">
                      {variant.sku || "—"}
                    </td>

                    <td className="px-5 py-4 text-slate-700">
                      {variant.cost_price ?? "—"}
                    </td>

                    <td className="px-5 py-4 font-semibold text-slate-800">
                      {variant.selling_price ?? "—"}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          variant.is_active
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {variant.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="px-5 py-12 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-50 text-slate-400">
              <Layers3 size={24} />
            </div>

            <h4 className="mt-3 font-semibold text-slate-700">
              No variants available
            </h4>

            <p className="mt-1 text-sm text-slate-500">
              This product does not have any variants yet.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
