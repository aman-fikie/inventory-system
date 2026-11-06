import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  RefreshCw,
  ShoppingCart,
  Clock3,
  CheckCircle2,
  Eye,
  Package,
  AlertCircle,
  CalendarDays,
  Building2,
} from "lucide-react";
import { Link } from "react-router-dom";
import purchaseService from "../purchaseService";

const TABS = [
  { id: "all", label: "All Orders", icon: ShoppingCart },
  { id: "pending", label: "Pending", icon: Clock3 },
  { id: "approved", label: "Approved", icon: CheckCircle2 },
];

const getOrdersFromResponse = (result) => {
  if (Array.isArray(result)) return result;

  if (Array.isArray(result?.data)) return result.data;

  if (Array.isArray(result?.data?.data)) {
    return result.data.data;
  }

  return [];
};

const formatDate = (date) => {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return date;

  return parsedDate.toLocaleDateString();
};

const getStatusStyle = (status) => {
  const normalized = String(status || "").toLowerCase();

  if (normalized === "approved") {
    return "bg-green-50 text-green-700 ring-green-600/20";
  }

  if (normalized === "pending") {
    return "bg-amber-50 text-amber-700 ring-amber-600/20";
  }

  if (normalized === "received") {
    return "bg-blue-50 text-blue-700 ring-blue-600/20";
  }

  if (normalized === "partially_received") {
    return "bg-purple-50 text-purple-700 ring-purple-600/20";
  }

  if (normalized === "cancelled") {
    return "bg-red-50 text-red-700 ring-red-600/20";
  }

  return "bg-slate-100 text-slate-600 ring-slate-500/20";
};

const formatStatus = (status) => {
  if (!status) return "Unknown";

  return String(status)
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
};

const getSupplierName = (order) => {
  return (
    order?.supplier?.name ||
    order?.supplier?.company_name ||
    order?.supplier_name ||
    "Unknown supplier"
  );
};

const getStoreName = (order) => {
  return (
    order?.store?.name || order?.store?.store_name || order?.store_name || "—"
  );
};

const getItemCount = (order) => {
  return Array.isArray(order?.items) ? order.items.length : 0;
};

const getOrderTotal = (order) => {
  if (order?.total_amount != null) return Number(order.total_amount);
  if (order?.total != null) return Number(order.total);
  if (order?.grand_total != null) return Number(order.grand_total);

  if (Array.isArray(order?.items)) {
    return order.items.reduce((total, item) => {
      const quantity = Number(item.quantity_ordered || 0);
      const unitCost = Number(item.unit_cost || 0);

      return total + quantity * unitCost;
    }, 0);
  }

  return null;
};

const formatMoney = (amount) => {
  if (amount == null || !Number.isFinite(amount)) return "—";

  return new Intl.NumberFormat(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
};

function SummaryCard({ title, value, icon: Icon, color }) {
  return (
    <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{title}</p>

        <div className={`rounded-xl p-3 ${color}`}>
          <Icon size={20} />
        </div>
      </div>

      <p className="mt-3 text-3xl font-bold text-slate-900">{value}</p>
    </div>
  );
}

export default function PurchaseOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [activeTab, setActiveTab] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const loadOrders = useCallback(async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await purchaseService.getPurchaseOrders();

      const fetchedOrders = getOrdersFromResponse(response);

      setOrders(fetchedOrders);
    } catch (err) {
      console.error("Purchase orders loading error:", err);

      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to load purchase orders. Please try again.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadOrders();
    }, 0);

    return () => clearTimeout(timer);
  }, [loadOrders]);

  const counts = useMemo(() => {
    return {
      all: orders.length,
      pending: orders.filter(
        (order) => String(order.status).toLowerCase() === "pending",
      ).length,
      approved: orders.filter(
        (order) => String(order.status).toLowerCase() === "approved",
      ).length,
    };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    let result = orders;

    if (activeTab !== "all") {
      result = result.filter(
        (order) => String(order.status).toLowerCase() === activeTab,
      );
    }

    const keyword = search.trim().toLowerCase();

    if (keyword) {
      result = result.filter((order) => {
        const poNumber = String(order.po_number || "").toLowerCase();
        const supplier = getSupplierName(order).toLowerCase();
        const store = getStoreName(order).toLowerCase();

        return (
          poNumber.includes(keyword) ||
          supplier.includes(keyword) ||
          store.includes(keyword)
        );
      });
    }

    return result;
  }, [orders, activeTab, search]);

  return (
    <div className="min-h-full space-y-6">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-quantum">
            Procurement
          </p>

          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            Purchase Orders
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Create, review, and manage supplier orders.
          </p>
        </div>

        <Link
          to="/dashboard/purchases/create"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-quantum px-5 py-3 text-sm font-semibold text-white shadow-md shadow-blue-200 transition hover:bg-blue-700"
        >
          <Plus size={19} />
          Create purchase order
        </Link>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <SummaryCard
          title="All orders"
          value={counts.all}
          icon={ShoppingCart}
          color="bg-blue-50 text-[#2457FF]"
        />

        <SummaryCard
          title="Pending approval"
          value={counts.pending}
          icon={Clock3}
          color="bg-amber-50 text-amber-600"
        />

        <SummaryCard
          title="Approved"
          value={counts.approved}
          icon={CheckCircle2}
          color="bg-green-50 text-green-600"
        />
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-blue-100 bg-white p-4 shadow-sm">
        {/* Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-100 pb-4">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const selected = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                  selected
                    ? "bg-quantum text-white shadow-md shadow-blue-200"
                    : "bg-slate-50 text-slate-600 hover:bg-blue-50 hover:text-quantum"
                }`}
              >
                <Icon size={17} />

                {tab.label}

                <span
                  className={`rounded-full px-2 py-0.5 text-xs ${
                    selected
                      ? "bg-white/20 text-white"
                      : "bg-slate-200 text-slate-600"
                  }`}
                >
                  {counts[tab.id]}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search and refresh */}
        <div className="flex flex-col gap-3 pt-4 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search PO number, supplier, or store..."
              className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-quantum focus:ring-4 focus:ring-blue-50"
            />
          </div>

          <button
            type="button"
            onClick={() => loadOrders(true)}
            disabled={loading || refreshing}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw size={17} className={refreshing ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>
      </div>

      {/* Orders table */}
      <div className="overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="font-bold text-slate-900">
              {TABS.find((tab) => tab.id === activeTab)?.label}
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              {filteredOrders.length} purchase order(s) found
            </p>
          </div>
        </div>

        {error && (
          <div className="m-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} className="mt-0.5 shrink-0" />

            <div className="flex-1">{error}</div>

            <button
              type="button"
              onClick={() => loadOrders()}
              className="font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center gap-3 py-16">
            <RefreshCw size={28} className="animate-spin text-quantum" />

            <p className="text-sm text-slate-500">Loading purchase orders...</p>
          </div>
        ) : !error && filteredOrders.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
            <div className="rounded-2xl bg-blue-50 p-4 text-quantum">
              <Package size={30} />
            </div>

            <h3 className="mt-4 font-semibold text-slate-800">
              {search
                ? "No matching purchase orders"
                : activeTab === "all"
                  ? "No purchase orders found"
                  : `No ${activeTab} purchase orders`}
            </h3>

            <p className="mt-2 max-w-md text-sm text-slate-500">
              {search
                ? "Try another search term."
                : "Purchase orders matching this category will appear here."}
            </p>
          </div>
        ) : !error ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-212.5 text-left">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-4 font-semibold">PO Number</th>
                  <th className="px-5 py-4 font-semibold">Supplier</th>
                  <th className="px-5 py-4 font-semibold">Store</th>
                  <th className="px-5 py-4 font-semibold">Order Date</th>
                  <th className="px-5 py-4 font-semibold">Items</th>
                  <th className="px-5 py-4 font-semibold">Total</th>
                  <th className="px-5 py-4 font-semibold">Status</th>
                  <th className="px-5 py-4 text-right font-semibold">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredOrders.map((order) => {
                  const total = getOrderTotal(order);

                  return (
                    <tr
                      key={order.id}
                      className="transition hover:bg-blue-50/40"
                    >
                      <td className="px-5 py-4">
                        <span className="font-semibold text-slate-800">
                          {order.po_number || `PO-${order.id}`}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <Building2 size={16} className="text-slate-400" />

                          <span className="text-sm text-slate-700">
                            {getSupplierName(order)}
                          </span>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-600">
                        {getStoreName(order)}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2 text-sm text-slate-600">
                          <CalendarDays size={15} className="text-slate-400" />

                          {formatDate(order.order_date)}
                        </div>
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-600">
                        {getItemCount(order)}
                      </td>

                      <td className="px-5 py-4 text-sm font-semibold text-slate-800">
                        {formatMoney(total)}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${getStatusStyle(
                            order.status,
                          )}`}
                        >
                          {formatStatus(order.status)}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-right">
                        <Link
                          to={`/dashboard/purchases/${order.id}`}
                          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-quantum hover:bg-blue-50 hover:text-quantum"
                        >
                          <Eye size={15} />
                          View
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>
    </div>
  );
}
