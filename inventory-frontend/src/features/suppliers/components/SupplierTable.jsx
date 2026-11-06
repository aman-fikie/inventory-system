import { Eye, Pencil, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";

const formatMoney = (value) =>
  Number(value || 0).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export default function SupplierTable({ suppliers = [], onDelete }) {
  if (suppliers.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-blue-600">
          <Eye size={25} />
        </div>

        <h3 className="mt-4 font-semibold text-slate-800">
          No suppliers found
        </h3>

        <p className="mt-2 text-sm text-slate-500">
          Try changing your filters or add a new supplier.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
      <table className="w-full min-w-237.5 text-left">
        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th className="px-5 py-4">Supplier</th>
            <th className="px-5 py-4">Contact person</th>
            <th className="px-5 py-4">Phone</th>
            <th className="px-5 py-4">Current balance</th>
            <th className="px-5 py-4">Purchase orders</th>
            <th className="px-5 py-4">Status</th>
            <th className="px-5 py-4 text-right">Actions</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {suppliers.map((supplier) => (
            <tr key={supplier.id} className="transition hover:bg-slate-50">
              <td className="px-5 py-4">
                <p className="font-semibold text-slate-800">{supplier.name}</p>

                <p className="mt-1 text-xs text-slate-500">
                  {supplier.email || "No email provided"}
                </p>
              </td>

              <td className="px-5 py-4 text-sm text-slate-600">
                {supplier.contact_person || "—"}
              </td>

              <td className="px-5 py-4 text-sm text-slate-600">
                {supplier.phone || "—"}
              </td>

              <td className="px-5 py-4 text-sm font-semibold text-slate-800">
                {formatMoney(supplier.current_balance)}
              </td>

              <td className="px-5 py-4 text-sm text-slate-600">
                {supplier.purchase_orders_count ?? 0}
              </td>

              <td className="px-5 py-4">
                <span
                  className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                    supplier.is_active
                      ? "bg-green-100 text-green-700"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {supplier.is_active ? "Active" : "Inactive"}
                </span>
              </td>

              <td className="px-5 py-4">
                <div className="flex justify-end gap-1">
                  <Link
                    to={`/dashboard/suppliers/${supplier.id}`}
                    title="View supplier"
                    className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-600"
                  >
                    <Eye size={17} />
                  </Link>

                  <Link
                    to={`/dashboard/suppliers/${supplier.id}/edit`}
                    title="Edit supplier"
                    className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-600"
                  >
                    <Pencil size={17} />
                  </Link>

                  <button
                    type="button"
                    title="Delete supplier"
                    onClick={() => onDelete(supplier)}
                    className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"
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
