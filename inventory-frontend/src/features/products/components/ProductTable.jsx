import { Eye, Pencil, Trash2, Package } from "lucide-react";
import { Link } from "react-router-dom";

const statusClass = {
  active: "bg-emerald-50 text-emerald-700",
  draft: "bg-amber-50 text-amber-700",
  inactive: "bg-slate-100 text-slate-600",
  archived: "bg-rose-50 text-rose-700",
};

export default function ProductTable({ products, onDelete, deletingId }) {
  if (!products.length) {
    return (
      <div className="px-5 py-16 text-center">
        <Package size={36} className="mx-auto text-slate-300" />
        <h3 className="mt-3 font-semibold text-slate-800">No products found</h3>
        <p className="mt-1 text-sm text-slate-500">
          Change your filters or add a new product.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-212.5 text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th className="px-5 py-4">Product</th>
            <th className="px-5 py-4">Product code</th>
            <th className="px-5 py-4">Category</th>
            <th className="px-5 py-4">Brand</th>
            <th className="px-5 py-4">Base unit</th>
            <th className="px-5 py-4">Status</th>
            <th className="px-5 py-4 text-right">Actions</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {products.map((product) => (
            <tr key={product.id} className="hover:bg-slate-50">
              <td className="px-5 py-4">
                <p className="font-semibold text-slate-800">{product.name}</p>
                <p className="mt-1 text-xs text-slate-400">ID: {product.id}</p>
              </td>

              <td className="px-5 py-4 font-mono text-xs text-slate-600">
                {product.product_code}
              </td>

              <td className="px-5 py-4 text-slate-600">
                {product.category?.name ?? "—"}
              </td>

              <td className="px-5 py-4 text-slate-600">
                {product.brand?.name ?? "—"}
              </td>

              <td className="px-5 py-4 text-slate-600">
                {product.base_unit?.name ?? "—"}
              </td>

              <td className="px-5 py-4">
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${statusClass[product.status] ?? "bg-slate-100 text-slate-600"}`}
                >
                  {product.status}
                </span>
              </td>

              <td className="px-5 py-4">
                <div className="flex justify-end gap-1">
                  <Link
                    to={`/dashboard/products/${product.id}`}
                    title="View"
                    className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-quantum"
                  >
                    <Eye size={17} />
                  </Link>

                  <Link
                    to={`/dashboard/products/${product.id}/edit`}
                    title="Edit"
                    className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-quantum"
                  >
                    <Pencil size={17} />
                  </Link>

                  <button
                    type="button"
                    title="Delete"
                    disabled={deletingId === product.id}
                    onClick={() => onDelete(product)}
                    className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600 disabled:opacity-40"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
