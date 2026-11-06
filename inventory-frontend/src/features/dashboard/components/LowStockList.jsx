import { AlertTriangle } from "lucide-react";

function LowStockList({ products }) {
  return (
    <div className="rounded-2xl border border-blue-100 bg-white shadow-sm">
      <div className="flex items-center gap-2 border-b border-slate-100 p-5">
        <AlertTriangle className="text-orange-500" size={20} />

        <div>
          <h3 className="font-semibold text-ink">Low Stock Alerts</h3>
          <p className="text-xs text-slate-500">
            Products at or below their reorder level
          </p>
        </div>
      </div>

      {products.length === 0 ? (
        <div className="p-8 text-center text-sm text-slate-500">
          No low-stock products were reported by the server.
        </div>
      ) : (
        <div className="divide-y divide-slate-100">
          {products.slice(0, 6).map((item) => {
            const variant = item.product_variant;
            const product = variant?.product;

            return (
              <div
                key={item.id}
                className="flex items-center justify-between gap-4 p-4"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium text-ink">
                    {product?.name || "Unknown Product"}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    {variant?.variant_name || "Default"}
                    {" · "}
                    {variant?.sku || "No SKU"}
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    {item.stock_location?.name || "Unknown Location"}
                  </p>
                </div>

                <div className="shrink-0 text-right">
                  <p className="font-semibold text-red-600">
                    {Number(item.quantity_on_hand || 0)}
                  </p>

                  <p className="text-xs text-slate-500">
                    Reorder: {Number(item.reorder_level || 0)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default LowStockList;
