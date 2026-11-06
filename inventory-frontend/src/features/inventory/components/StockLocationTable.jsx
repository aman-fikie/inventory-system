import { Link } from "react-router-dom";
import { Eye, Pencil, MapPin } from "lucide-react";

export default function StockLocationTable({ locations = [] }) {
  if (!locations.length) {
    return (
      <div className="py-14 text-center">
        <MapPin size={34} className="mx-auto text-slate-300" />

        <h3 className="mt-3 font-semibold text-slate-800">
          No stock locations found
        </h3>

        <p className="mt-1 text-sm text-slate-500">
          Create a location to start organizing your inventory.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-175 text-left">
        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th className="px-5 py-4">Location</th>
            <th className="px-5 py-4">Code</th>
            <th className="px-5 py-4">Store</th>
            <th className="px-5 py-4">Status</th>
            <th className="px-5 py-4 text-right">Actions</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {locations.map((location) => (
            <tr key={location.id} className="hover:bg-blue-50/40">
              <td className="px-5 py-4">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-blue-50 p-2 text-quantum">
                    <MapPin size={18} />
                  </div>

                  <div>
                    <p className="font-semibold text-slate-800">
                      {location.name}
                    </p>

                    <p className="text-xs text-slate-500">
                      {location.description || "No description"}
                    </p>
                  </div>
                </div>
              </td>

              <td className="px-5 py-4 text-sm text-slate-600">
                {location.code || "—"}
              </td>

              <td className="px-5 py-4 text-sm text-slate-600">
                {location.store?.name || location.store?.store_name || "—"}
              </td>

              <td className="px-5 py-4">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    location.is_active
                      ? "bg-green-50 text-green-700"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {location.is_active ? "Active" : "Inactive"}
                </span>
              </td>

              <td className="px-5 py-4">
                <div className="flex justify-end gap-2">
                  <Link
                    to={`/dashboard/locations/${location.id}`}
                    title="View location"
                    className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-blue-50 hover:text-quantum"
                  >
                    <Eye size={16} />
                  </Link>

                  <Link
                    to={`/dashboard/locations/${location.id}/edit`}
                    title="Edit location"
                    className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-blue-50 hover:text-quantum"
                  >
                    <Pencil size={16} />
                  </Link>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
