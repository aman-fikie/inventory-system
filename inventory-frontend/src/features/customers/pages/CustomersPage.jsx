import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, RefreshCw, Search, Users } from "lucide-react";

import customerService from "../customerService";
import usePermission from "../../../hooks/usePermission";

export default function CustomersPage() {
  const { can } = usePermission();
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadCustomers = async () => {
    setLoading(true);
    setError("");

    try {
      const result = await customerService.getCustomers(
        search ? { search } : {},
      );
      setCustomers(result);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || "Unable to load customers.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timeoutId = window.setTimeout(loadCustomers, 0);
    return () => window.clearTimeout(timeoutId);
  }, []);

  const filtered = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    if (!keyword) return customers;

    return customers.filter((customer) =>
      `${customer.name} ${customer.phone} ${customer.email || ""}`
        .toLowerCase()
        .includes(keyword),
    );
  }, [customers, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-quantum">
            Sales & customers
          </p>
          <h1 className="mt-1 text-2xl font-bold text-ink">Customers</h1>
          <p className="mt-1 text-sm text-slate-500">
            Customer records used by POS, invoices and sales history.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={loadCustomers}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          {can("create customer") && (
            <Link
              to="/dashboard/customers/create"
              className="inline-flex items-center gap-2 rounded-xl bg-quantum px-4 py-2.5 text-sm font-semibold text-white"
            >
              <Plus size={16} />
              Add customer
            </Link>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-500">Customer records</p>
          <Users className="text-quantum" size={22} />
        </div>
        <p className="mt-3 text-3xl font-bold text-ink">{customers.length}</p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-5">
          <div className="relative max-w-md">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search name, phone or email..."
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-quantum"
            />
          </div>
        </div>

        {error ? (
          <p className="p-6 text-sm text-red-600">{error}</p>
        ) : loading ? (
          <p className="p-10 text-center text-sm text-slate-500">
            Loading customers...
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Phone</th>
                  <th className="px-5 py-3">Email</th>
                  <th className="px-5 py-3">Credit</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((customer) => (
                  <tr key={customer.id} className="hover:bg-slate-50">
                    <td className="px-5 py-4">
                      <Link
                        to={`/dashboard/customers/${customer.id}`}
                        className="font-medium text-quantum hover:underline"
                      >
                        {customer.name}
                      </Link>
                    </td>
                    <td className="px-5 py-4 text-slate-600">{customer.phone}</td>
                    <td className="px-5 py-4 text-slate-600">
                      {customer.email || "—"}
                    </td>
                    <td className="px-5 py-4">
                      {Number(customer.store_credit_balance || 0).toFixed(2)}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          customer.is_active
                            ? "bg-green-100 text-green-700"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {customer.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                  </tr>
                ))}

                {filtered.length === 0 && (
                  <tr>
                    <td colSpan="5" className="p-10 text-center text-slate-500">
                      No customers found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
