import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { BarChart3, Eye, RefreshCw, Search } from "lucide-react";

import salesService from "../salesService";
import { formatCurrency, formatDate } from "../../../utils/format";
import usePermission from "../../../hooks/usePermission";

const STATUS_STYLES = {
  completed: "bg-green-100 text-green-700",
  voided: "bg-red-100 text-red-700",
  returned: "bg-orange-100 text-orange-700",
  pending: "bg-yellow-100 text-yellow-700",
};

export default function SalesPage() {
  const { can } = usePermission();

  const [sales, setSales] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = {};
      if (statusFilter !== "all" && statusFilter !== "returned") params.status = statusFilter;
      if (search.trim()) params.search = search.trim();
      const result = await salesService.getSales(params);
      setSales(result);
    } catch (requestError) {
      setError(requestError?.response?.data?.message || "Unable to load sales.");
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => { load(); }, [load]);

  const filtered = useMemo(() => {
    const kw = search.trim().toLowerCase();
    return sales.filter((sale) => {
      const matchesSearch = !kw ||
        (sale.invoice_number || "").toLowerCase().includes(kw) ||
        (sale.customer?.name || "").toLowerCase().includes(kw);
      const hasReturns = (sale.items || []).some((item) => Number(item.quantity_returned || 0) > 0);
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "returned" ? hasReturns : sale.status === statusFilter);
      return matchesSearch && matchesStatus;
    });
  }, [sales, search, statusFilter]);

  const totalRevenue = filtered
    .filter((s) => s.status === "completed")
    .reduce((sum, s) => sum + Number(s.grand_total || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-quantum">
            Sales & Customers
          </p>
          <h1 className="mt-1 text-2xl font-bold text-ink">Sales History</h1>
          <p className="mt-1 text-sm text-slate-500">
            All completed, voided, and returned transactions.
          </p>
        </div>
        <button
          onClick={load}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Total Sales</p>
            <BarChart3 className="text-quantum" size={22} />
          </div>
          <p className="mt-3 text-3xl font-bold text-ink">{filtered.length}</p>
        </div>

        <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Total Revenue</p>
            <span className="rounded-xl bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">Completed</span>
          </div>
          <p className="mt-3 text-3xl font-bold text-ink">{formatCurrency(totalRevenue)}</p>
        </div>

        <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Voided / Returned</p>
            <span className="rounded-xl bg-red-50 px-3 py-1 text-xs font-semibold text-red-600">Cancelled</span>
          </div>
          <p className="mt-3 text-3xl font-bold text-ink">
            {filtered.filter((s) => s.status === "voided" || (s.items || []).some((item) => Number(item.quantity_returned || 0) > 0)).length}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search invoice number or customer…"
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-quantum"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-quantum"
        >
          <option value="all">All statuses</option>
          <option value="completed">Completed</option>
          <option value="voided">Voided</option>
          <option value="returned">Returned</option>
        </select>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>
      )}

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="font-semibold text-ink">Sales Records</h2>
          <p className="mt-0.5 text-xs text-slate-500">{filtered.length} transaction(s)</p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-3 p-12">
            <div className="h-6 w-6 animate-spin rounded-full border-4 border-quantum border-t-transparent" />
            <span className="text-sm text-slate-500">Loading sales…</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4">Invoice</th>
                  <th className="px-5 py-4">Customer</th>
                  <th className="px-5 py-4">Cashier</th>
                  <th className="px-5 py-4">Register</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Total</th>
                  <th className="px-5 py-4">Status</th>
                  {can("view sales") && <th className="px-5 py-4 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((sale) => (
                  <tr key={sale.id} className="hover:bg-slate-50">
                    <td className="whitespace-nowrap px-5 py-4 font-medium text-ink">
                      {sale.invoice_number || `#${sale.id}`}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                      {sale.customer?.name || "Walk-in"}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                      {sale.user?.name || "—"}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                      {sale.pos_session?.register?.name || "—"}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                      {formatDate(sale.created_at)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 font-semibold text-ink">
                      {formatCurrency(sale.grand_total)}
                    </td>
                    <td className="px-5 py-4">
                      <span className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${STATUS_STYLES[sale.status] || "bg-slate-100 text-slate-600"}`}>
                        {sale.status}
                      </span>
                      {sale.status === "completed" && (sale.items || []).some((item) => Number(item.quantity_returned || 0) > 0) && (
                        <span className="ml-2 rounded-full bg-orange-50 px-3 py-1 text-xs font-medium text-orange-700">Items returned</span>
                      )}
                    </td>
                    {can("view sales") && (
                      <td className="px-5 py-4 text-right">
                        <Link
                          to={`/dashboard/sales/${sale.id}`}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-ink hover:border-quantum hover:text-quantum"
                        >
                          <Eye size={13} />
                          View
                        </Link>
                      </td>
                    )}
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan="8" className="p-10 text-center text-sm text-slate-500">
                      No sales records found.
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
