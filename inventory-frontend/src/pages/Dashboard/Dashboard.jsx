import { useCallback, useEffect, useState } from "react";
import {
  Package,
  Users,
  ShoppingCart,
  Banknote,
  RefreshCw,
  TrendingUp,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
  ReceiptText,
  Boxes,
  Activity,
} from "lucide-react";

import { fetchDashboardData } from "../../features/dashboard/dashboardService";
import SectionError from "../../features/dashboard/components/SectionError";

/* ── helpers ── */
const fmt = (amount) =>
  new Intl.NumberFormat("en-ET", {
    style: "currency",
    currency: "ETB",
    maximumFractionDigits: 2,
  }).format(Number(amount || 0));

const fmtDate = (date) => {
  if (!date) return "—";
  return new Date(date).toLocaleDateString("en-ET", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

/* ── KPI card ── */
function KpiCard({ title, value, sub, icon: Icon, accent, trend, trendLabel }) {
  const accents = {
    blue:   { ring: "ring-blue-100",   icon: "bg-blue-100 text-blue-600",   bar: "bg-blue-500" },
    green:  { ring: "ring-green-100",  icon: "bg-green-100 text-green-600", bar: "bg-green-500" },
    purple: { ring: "ring-purple-100", icon: "bg-purple-100 text-purple-600", bar: "bg-purple-500" },
    amber:  { ring: "ring-amber-100",  icon: "bg-amber-100 text-amber-600", bar: "bg-amber-500" },
  };
  const a = accents[accent] || accents.blue;

  return (
    <div className={`relative overflow-hidden rounded-2xl bg-white ring-1 ${a.ring} shadow-sm`}>
      {/* left color bar */}
      <div className={`absolute left-0 top-0 h-full w-1 ${a.bar}`} />

      <div className="p-5 pl-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{title}</p>
            <p className="mt-2 text-2xl font-extrabold text-ink">{value}</p>
            {sub && <p className="mt-1 text-xs text-slate-500">{sub}</p>}
          </div>
          <div className={`rounded-2xl p-3 ${a.icon}`}>
            <Icon size={22} />
          </div>
        </div>

        {trend !== undefined && (
          <div className="mt-4 flex items-center gap-1">
            {trend >= 0 ? (
              <ArrowUpRight size={14} className="text-green-500" />
            ) : (
              <ArrowDownRight size={14} className="text-red-500" />
            )}
            <span className={`text-xs font-semibold ${trend >= 0 ? "text-green-600" : "text-red-600"}`}>
              {trendLabel}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

/* ── recent sales table ── */
function RecentSalesCard({ sales }) {
  const sorted = [...(sales || [])].sort(
    (a, b) => new Date(b.created_at) - new Date(a.created_at)
  ).slice(0, 8);

  const STATUS = {
    completed: "bg-emerald-100 text-emerald-700",
    voided:    "bg-red-100 text-red-700",
    returned:  "bg-amber-100 text-amber-700",
  };

  return (
    <div className="flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-blue-100">
      {/* card header */}
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
        <div className="flex items-center gap-2">
          <ReceiptText className="text-quantum" size={19} />
          <div>
            <p className="font-semibold text-ink">Recent Sales</p>
            <p className="text-xs text-slate-500">Latest {sorted.length} transactions</p>
          </div>
        </div>
        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-quantum">
          {(sales || []).length} total
        </span>
      </div>

      {sorted.length === 0 ? (
        <div className="flex flex-1 items-center justify-center p-10 text-sm text-slate-400">
          No sales recorded yet.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50/80 text-xs uppercase text-slate-400">
              <tr>
                <th className="px-5 py-3">Invoice</th>
                <th className="px-5 py-3">Customer</th>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3 text-right">Amount</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sorted.map((sale) => (
                <tr key={sale.id} className="group transition hover:bg-blue-50/30">
                  <td className="whitespace-nowrap px-5 py-3.5 font-medium text-ink">
                    {sale.invoice_number || `#${sale.id}`}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-slate-600">
                    {sale.customer?.name || "Walk-in"}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-slate-500">
                    {fmtDate(sale.created_at)}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-right font-semibold text-ink">
                    {fmt(sale.grand_total)}
                  </td>
                  <td className="px-5 py-3.5">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${STATUS[sale.status] || "bg-slate-100 text-slate-500"}`}>
                      {sale.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/* ── low stock card ── */
function LowStockCard({ products }) {
  return (
    <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-orange-100">
      <div className="flex items-center gap-2 border-b border-orange-100 bg-orange-50/50 px-5 py-4">
        <AlertTriangle className="text-orange-500" size={19} />
        <div>
          <p className="font-semibold text-ink">Low Stock Alerts</p>
          <p className="text-xs text-slate-500">
            {(products || []).length} variant(s) at or below reorder level
          </p>
        </div>
      </div>

      {(products || []).length === 0 ? (
        <div className="flex items-center justify-center gap-2 p-8 text-sm text-green-600">
          <Activity size={16} />
          All products are well-stocked.
        </div>
      ) : (
        <div className="divide-y divide-slate-100">
          {products.slice(0, 7).map((item) => {
            const variant = item.product_variant;
            const product = variant?.product;
            const qty = Number(item.quantity_on_hand || 0);
            const reorder = Number(item.reorder_level || 0);
            const pct = reorder > 0 ? Math.min(100, (qty / reorder) * 100) : 0;

            return (
              <div key={item.id} className="px-5 py-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">
                      {product?.name || "Unknown"}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {variant?.variant_name || "Default"}
                      {variant?.sku ? ` · ${variant.sku}` : ""}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-400">
                      {item.stock_location?.name || "—"}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-bold text-red-600">{qty}</p>
                    <p className="text-xs text-slate-400">/ {reorder}</p>
                  </div>
                </div>
                {/* mini progress bar */}
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full transition-all ${qty <= 0 ? "bg-red-500" : "bg-orange-400"}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ── quick links ── */
function QuickLinks() {
  const links = [
    { label: "New Sale (POS)", href: "/dashboard/pos", color: "bg-quantum text-white" },
    { label: "New Purchase Order", href: "/dashboard/purchases/create", color: "bg-ink text-white" },
    { label: "Stock Adjustment", href: "/dashboard/stock-adjustments", color: "bg-slate-700 text-white" },
    { label: "Add Customer", href: "/dashboard/customers/create", color: "bg-teal-600 text-white" },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {links.map((link) => (
        <a
          key={link.href}
          href={link.href}
          className={`flex items-center justify-center gap-2 rounded-2xl px-4 py-3.5 text-sm font-semibold shadow-sm transition hover:opacity-90 ${link.color}`}
        >
          {link.label}
        </a>
      ))}
    </div>
  );
}

/* ──────────────────────── Main Dashboard ──────────────────────── */

function Dashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [pageError, setPageError] = useState("");

  const loadDashboard = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setPageError("");
    try {
      const result = await fetchDashboardData();
      setDashboard(result);
    } catch (err) {
      setPageError(err.message || "Something went wrong loading the dashboard.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const result = await fetchDashboardData();
        if (mounted) setDashboard(result);
      } catch (err) {
        if (mounted) setPageError(err.message || "Unable to load dashboard.");
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  /* loading skeleton */
  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
        <div className="relative h-14 w-14">
          <div className="absolute inset-0 animate-spin rounded-full border-4 border-quantum border-t-transparent" />
          <div className="absolute inset-3 rounded-full bg-quantum/20" />
        </div>
        <div className="text-center">
          <p className="font-semibold text-ink">Loading your dashboard…</p>
          <p className="mt-1 text-sm text-slate-500">Pulling data from all modules</p>
        </div>
      </div>
    );
  }

  if (pageError) {
    return (
      <div className="rounded-2xl border border-red-200 bg-white p-6">
        <SectionError message={pageError} />
        <button
          onClick={() => loadDashboard()}
          className="mt-4 rounded-lg bg-quantum px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          Retry
        </button>
      </div>
    );
  }

  const errs = dashboard?.errors || {};
  const salesReport = dashboard?.salesReport;
  const productCount = (dashboard?.products || []).length;
  const customerCount = (dashboard?.customers || []).length;
  const salesCount = Number(salesReport?.total_sales_count || 0);
  const revenue = Number(salesReport?.total_revenue || 0);
  const discount = Number(salesReport?.total_discount || 0);
  const tax = Number(salesReport?.total_tax || 0);

  return (
    <div className="space-y-7">

      {/* ── Top bar ── */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">Dashboard Overview</h1>
          <p className="mt-1 text-sm text-slate-500">
            Real-time snapshot of your mobile shop operations.
          </p>
        </div>
        <button
          onClick={() => loadDashboard(true)}
          disabled={refreshing}
          className="inline-flex items-center gap-2 rounded-xl bg-quantum px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
        >
          <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
          {refreshing ? "Refreshing…" : "Refresh"}
        </button>
      </div>

      {/* ── KPI cards ── */}
      <section>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {errs.products ? (
            <SectionError message={errs.products.message} />
          ) : (
            <KpiCard
              title="Total Products"
              value={productCount.toLocaleString()}
              sub="Active product catalog"
              icon={Package}
              accent="blue"
              trend={0}
              trendLabel="catalog items"
            />
          )}

          {errs.customers ? (
            <SectionError message={errs.customers.message} />
          ) : (
            <KpiCard
              title="Total Customers"
              value={customerCount.toLocaleString()}
              sub="Registered customer records"
              icon={Users}
              accent="purple"
            />
          )}

          {errs.salesReport ? (
            <SectionError message={errs.salesReport.message} />
          ) : (
            <KpiCard
              title="Total Sales"
              value={salesCount.toLocaleString()}
              sub="All-time completed transactions"
              icon={ShoppingCart}
              accent="green"
            />
          )}

          {errs.salesReport ? (
            <SectionError message={errs.salesReport.message} />
          ) : (
            <KpiCard
              title="Total Revenue"
              value={fmt(revenue)}
              sub="Gross sales revenue"
              icon={Banknote}
              accent="amber"
            />
          )}
        </div>
      </section>

      {/* ── Quick actions ── */}
      <section>
        <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
          Quick Actions
        </p>
        <QuickLinks />
      </section>

      {/* ── Financial highlights ── */}
      {!errs.salesReport && salesReport && (
        <section>
          <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
            Financial Highlights
          </p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="flex items-center gap-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-blue-100">
              <div className="rounded-2xl bg-green-100 p-3">
                <TrendingUp className="text-green-600" size={22} />
              </div>
              <div>
                <p className="text-xs text-slate-500">Net Revenue</p>
                <p className="mt-1 text-lg font-bold text-ink">{fmt(revenue - discount)}</p>
                <p className="text-xs text-slate-400">After discounts</p>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-blue-100">
              <div className="rounded-2xl bg-red-100 p-3">
                <Banknote className="text-red-500" size={22} />
              </div>
              <div>
                <p className="text-xs text-slate-500">Total Discounts</p>
                <p className="mt-1 text-lg font-bold text-ink">{fmt(discount)}</p>
                <p className="text-xs text-slate-400">Applied on sales</p>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-blue-100">
              <div className="rounded-2xl bg-purple-100 p-3">
                <Boxes className="text-purple-600" size={22} />
              </div>
              <div>
                <p className="text-xs text-slate-500">Tax Collected</p>
                <p className="mt-1 text-lg font-bold text-ink">{fmt(tax)}</p>
                <p className="text-xs text-slate-400">Total VAT / tax</p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ── Recent sales + low stock ── */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-5">
        <div className="xl:col-span-3">
          {errs.recentSales ? (
            <SectionError message={errs.recentSales.message} />
          ) : dashboard?.recentSales == null ? (
            <SectionError message="Sales data is unavailable." />
          ) : (
            <RecentSalesCard sales={dashboard.recentSales} />
          )}
        </div>

        <div className="xl:col-span-2">
          {errs.lowStock ? (
            <SectionError message={errs.lowStock.message} />
          ) : dashboard?.lowStock == null ? (
            <SectionError message="Low-stock data is unavailable." />
          ) : (
            <LowStockCard products={dashboard.lowStock} />
          )}
        </div>
      </section>
    </div>
  );
}

export default Dashboard;
