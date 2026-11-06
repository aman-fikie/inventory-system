import { useCallback, useEffect, useState } from "react";
import { ArrowDownCircle, ArrowRightLeft, ArrowUpCircle, Eye, RefreshCw, Search } from "lucide-react";

import inventoryService from "../inventoryService";
import { formatDate } from "../../../utils/format";

const TYPE_LABELS = {
  adjustment_in: { label: "Adjustment In", color: "bg-green-100 text-green-700", icon: ArrowUpCircle },
  adjustment_out: { label: "Adjustment Out", color: "bg-red-100 text-red-700", icon: ArrowDownCircle },
  transfer: { label: "Transfer", color: "bg-blue-100 text-blue-700", icon: ArrowRightLeft },
  purchase_receipt: { label: "Purchase Receipt", color: "bg-purple-100 text-purple-700", icon: ArrowUpCircle },
  sale_issue: { label: "Sale Issue", color: "bg-orange-100 text-orange-700", icon: ArrowDownCircle },
  sale_void: { label: "Sale Void", color: "bg-slate-100 text-slate-700", icon: ArrowUpCircle },
  sale_return: { label: "Sale Return", color: "bg-teal-100 text-teal-700", icon: ArrowUpCircle },
};

function TypeBadge({ type }) {
  const meta = TYPE_LABELS[type] || { label: type, color: "bg-slate-100 text-slate-600", icon: ArrowRightLeft };
  const Icon = meta.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${meta.color}`}>
      <Icon size={12} />
      {meta.label}
    </span>
  );
}

export default function StockTransactionsPage() {
  const [transactions, setTransactions] = useState([]);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await inventoryService.getStockTransactions(
        typeFilter !== "all" ? { transaction_type: typeFilter } : {}
      );
      setTransactions(result);
    } catch (requestError) {
      setError(requestError?.response?.data?.message || "Unable to load transactions.");
    } finally {
      setLoading(false);
    }
  }, [typeFilter]);

  useEffect(() => { load(); }, [load]);

  const filtered = transactions.filter((tx) => {
    if (!search.trim()) return true;
    const kw = search.toLowerCase();
    return (
      tx.reference_number?.toLowerCase().includes(kw) ||
      tx.notes?.toLowerCase().includes(kw) ||
      tx.transaction_type?.toLowerCase().includes(kw)
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-quantum">
            Inventory Management
          </p>
          <h1 className="mt-1 text-2xl font-bold text-ink">Stock Transactions</h1>
          <p className="mt-1 text-sm text-slate-500">
            Full audit trail of all inventory movements.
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

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-blue-100 bg-white p-4 shadow-sm sm:flex-row">
        <div className="relative flex-1">
          <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search reference or notes…"
            className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-quantum"
          />
        </div>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-quantum"
        >
          <option value="all">All types</option>
          {Object.entries(TYPE_LABELS).map(([value, meta]) => (
            <option key={value} value={value}>{meta.label}</option>
          ))}
        </select>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>
      )}

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="font-semibold text-ink">Transaction Log</h2>
          <p className="mt-0.5 text-xs text-slate-500">{filtered.length} record(s)</p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-3 p-12">
            <div className="h-6 w-6 animate-spin rounded-full border-4 border-quantum border-t-transparent" />
            <span className="text-sm text-slate-500">Loading transactions…</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4">#</th>
                  <th className="px-5 py-4">Type</th>
                  <th className="px-5 py-4">Reference</th>
                  <th className="px-5 py-4">Notes</th>
                  <th className="px-5 py-4">Items</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((tx) => (
                  <tr key={tx.id} className="hover:bg-slate-50">
                    <td className="whitespace-nowrap px-5 py-4 text-slate-500">#{tx.id}</td>
                    <td className="whitespace-nowrap px-5 py-4">
                      <TypeBadge type={tx.transaction_type} />
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 font-medium text-ink">
                      {tx.reference_number || "—"}
                    </td>
                    <td className="max-w-xs truncate px-5 py-4 text-slate-600">
                      {tx.notes || "—"}
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {(tx.items || []).length}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                      {formatDate(tx.created_at)}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        onClick={() => setSelected(selected?.id === tx.id ? null : tx)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-ink hover:border-quantum hover:text-quantum"
                      >
                        <Eye size={13} />
                        {selected?.id === tx.id ? "Hide" : "View"}
                      </button>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan="7" className="p-10 text-center text-sm text-slate-500">
                      No transactions found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Detail panel */}
      {selected && (
        <div className="rounded-2xl border border-blue-200 bg-blue-50/40 p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold text-ink">
              Transaction #{selected.id} — <TypeBadge type={selected.transaction_type} />
            </h3>
            <button onClick={() => setSelected(null)} className="text-sm text-slate-500 hover:text-ink">
              Close
            </button>
          </div>
          <p className="mb-4 text-sm text-slate-600">{selected.notes || "No notes."}</p>
          <div className="overflow-x-auto rounded-xl border border-blue-100 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Variant</th>
                  <th className="px-4 py-3">Location</th>
                  <th className="px-4 py-3 text-right">Qty Change</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(selected.items || []).map((item) => {
                  const delta = Number(item.quantity_delta || 0);
                  return (
                    <tr key={item.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-medium text-ink">
                        {item.product_variant?.product?.name || "—"}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {item.product_variant?.variant_name || item.product_variant?.sku || "—"}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {item.stock_location?.name || "—"}
                        {item.stock_location?.store?.name ? ` · ${item.stock_location.store.name}` : ""}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span className={`font-bold ${delta >= 0 ? "text-green-600" : "text-red-600"}`}>
                          {delta >= 0 ? "+" : ""}{delta.toLocaleString()}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
