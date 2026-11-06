import { Package, MapPin } from "lucide-react";

const getProductName = (balance) => {
  const variant = balance.product_variant;

  return (
    variant?.product?.name ||
    balance.product?.name ||
    variant?.name ||
    "Unknown product"
  );
};

const getVariantName = (balance) => {
  const variant = balance.product_variant;

  if (!variant) return "—";

  return (
    variant.variant_name || variant.name || variant.sku || "Standard variant"
  );
};

const getSku = (balance) => {
  return (
    balance.product_variant?.sku ||
    balance.product_variant?.product?.sku ||
    balance.sku ||
    "—"
  );
};

const getLocationName = (balance) => {
  return (
    balance.stock_location?.name || balance.location?.name || "Unknown location"
  );
};

const getStoreName = (balance) => {
  return (
    balance.stock_location?.store?.name ||
    balance.stock_location?.store?.store_name ||
    balance.store?.name ||
    "—"
  );
};

export default function StockBalanceTable({ balances = [] }) {
  if (!balances.length) {
    return (
      <div className="py-14 text-center">
        <Package size={34} className="mx-auto text-slate-300" />

        <h3 className="mt-3 font-semibold text-slate-800">
          No stock balances found
        </h3>

        <p className="mt-1 text-sm text-slate-500">
          Inventory quantities will appear here when stock transactions are
          posted.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-212.5 text-left">
        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th className="px-5 py-4">Product</th>
            <th className="px-5 py-4">Variant</th>
            <th className="px-5 py-4">SKU</th>
            <th className="px-5 py-4">Store</th>
            <th className="px-5 py-4">Stock location</th>
            <th className="px-5 py-4 text-right">Quantity on hand</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {balances.map((balance) => {
            const quantity = Number(balance.quantity_on_hand ?? 0);

            return (
              <tr key={balance.id} className="transition hover:bg-blue-50/40">
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-blue-50 p-2 text-quantum">
                      <Package size={18} />
                    </div>

                    <span className="font-semibold text-slate-800">
                      {getProductName(balance)}
                    </span>
                  </div>
                </td>

                <td className="px-5 py-4 text-sm text-slate-600">
                  {getVariantName(balance)}
                </td>

                <td className="px-5 py-4 text-sm text-slate-600">
                  {getSku(balance)}
                </td>

                <td className="px-5 py-4 text-sm text-slate-600">
                  {getStoreName(balance)}
                </td>

                <td className="px-5 py-4">
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <MapPin size={15} className="text-slate-400" />
                    {getLocationName(balance)}
                  </div>
                </td>

                <td className="px-5 py-4 text-right">
                  <span
                    className={`inline-flex rounded-lg px-3 py-2 text-sm font-bold ${
                      quantity > 0
                        ? "bg-green-50 text-green-700"
                        : "bg-red-50 text-red-600"
                    }`}
                  >
                    {quantity.toLocaleString()}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
