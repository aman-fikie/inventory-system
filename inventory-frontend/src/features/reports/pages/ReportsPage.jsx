import { useState } from "react";
import {
  BarChart3,
  AlertTriangle,
  Banknote,
  Boxes,
  ShoppingBag,
  TrendingUp,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

import reportService from "../reportService";
import { formatCurrency, formatDate } from "../../../utils/format";
import usePermission from "../../../hooks/usePermission";

/* ─── helpers ─── */
const REPORTS = [
  { key: "sales",        label: "Sales Report",           icon: BarChart3,    color: "text-quantum",    bg: "bg-blue-50" },
  { key: "inventory",    label: "Inventory Report",        icon: Boxes,        color: "text-teal-600",   bg: "bg-teal-50" },
  { key: "procurement",  label: "Procurement Report",      icon: ShoppingBag,  color: "text-purple-600", bg: "bg-purple-50" },
  { key: "financial",    label: "Financial Summary",       icon: TrendingUp,   color: "text-green-600",  bg: "bg-green-50" },
  { key: "lowStock",     label: "Low Stock Alerts",        icon: AlertTriangle,color: "text-orange-500", bg: "bg-orange-50" },
  { key: "cashRecon",    label: "Cash Reconciliation",     icon: Banknote,     color: "text-indigo-600", bg: "bg-indigo-50" },
];

const STATUS_BADGE = {
  completed: "bg-green-100 text-green-700",
  voided: "bg-red-100 text-red-700",
  pending: "bg-yellow-100 text-yellow-700",
  approved: "bg-blue-100 text-blue-700",
  partially_received: "bg-orange-100 text-orange-700",
  fully_received: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-600",
};

/* ─── sub-components ─── */

function KpiCard({ label, value, sub }) {
  return (
    <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-bold text-ink">{value}</p>
      {sub && <p className="mt-1 text-xs text-slate-400">{sub}</p>}
    </div>
  );
}

/* ──────────────────── individual report panels ──────────────────── */

function SalesReportPanel({ data, params, onParamChange, onRun, loading }) {
  return (
    <div className="space-y-5">
      {/* filters */}
      <div className="flex flex-wrap gap-3">
        <button onClick={onRun} disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl bg-quantum px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60">
          <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
          {loading ? "Loading…" : "Run Report"}
        </button>
      </div>

      {data && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <KpiCard label="Total Sales" value={Number(data.total_sales_count || 0).toLocaleString()} />
            <KpiCard label="Revenue" value={formatCurrency(data.total_revenue)} />
            <KpiCard label="Total Discounts" value={formatCurrency(data.total_discount)} />
            <KpiCard label="Total Tax" value={formatCurrency(data.total_tax)} />
          </div>

          <div className="overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-sm">
            <div className="border-b border-slate-100 px-5 py-4">
              <h3 className="font-semibold text-ink">Sales Transactions</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Invoice</th>
                    <th className="px-5 py-3">Customer</th>
                    <th className="px-5 py-3">Store</th>
                    <th className="px-5 py-3">Date</th>
                    <th className="px-5 py-3 text-right">Total</th>
                    <th className="px-5 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(data.sales || []).slice(0, 50).map((sale) => (
                    <tr key={sale.id} className="hover:bg-slate-50">
                      <td className="px-5 py-3 font-medium text-ink">{sale.invoice_number}</td>
                      <td className="px-5 py-3 text-slate-600">{sale.customer?.name || "Walk-in"}</td>
                      <td className="px-5 py-3 text-slate-600">{sale.pos_session?.register?.store?.name || "—"}</td>
                      <td className="px-5 py-3 text-slate-600">{formatDate(sale.created_at)}</td>
                      <td className="px-5 py-3 text-right font-semibold text-ink">{formatCurrency(sale.grand_total)}</td>
                      <td className="px-5 py-3">
                        <span className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${STATUS_BADGE[sale.status] || "bg-slate-100 text-slate-600"}`}>
                          {sale.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {(data.sales || []).length === 0 && (
                    <tr><td colSpan="6" className="p-8 text-center text-slate-500">No sales for this period.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function InventoryReportPanel({ data, onRun, loading }) {
  return (
    <div className="space-y-5">
      <button onClick={onRun} disabled={loading}
        className="inline-flex items-center gap-2 rounded-xl bg-quantum px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60">
        <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
        {loading ? "Loading…" : "Run Report"}
      </button>

      {data && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <KpiCard label="Total SKUs" value={Number(data.sku_count || 0).toLocaleString()} />
            <KpiCard label="Total Units on Hand" value={Number(data.total_units || 0).toLocaleString()} />
            <KpiCard label="Zero-Stock Records" value={Number(data.zero_stock_count || 0).toLocaleString()} />
            <KpiCard label="Estimated Cost Value" value={formatCurrency(data.estimated_cost_value)} />
            <KpiCard label="Estimated Retail Value" value={formatCurrency(data.estimated_retail_value)} />
            <KpiCard label="Locations Active" value={Number(data.location_count || 0).toLocaleString()} />
          </div>

          <div className="overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-sm">
            <div className="border-b border-slate-100 px-5 py-4">
              <h3 className="font-semibold text-ink">Stock Balances</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Product</th>
                    <th className="px-5 py-3">Variant</th>
                    <th className="px-5 py-3">SKU</th>
                    <th className="px-5 py-3">Location</th>
                    <th className="px-5 py-3 text-right">On Hand</th>
                    <th className="px-5 py-3 text-right">Retail Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(data.balances || []).slice(0, 100).map((b) => (
                    <tr key={b.id} className="hover:bg-slate-50">
                      <td className="px-5 py-3 font-medium text-ink">{b.product_variant?.product?.name || "—"}</td>
                      <td className="px-5 py-3 text-slate-600">{b.product_variant?.variant_name || "—"}</td>
                      <td className="px-5 py-3 text-slate-500">{b.product_variant?.sku || "—"}</td>
                      <td className="px-5 py-3 text-slate-600">{b.stock_location?.name || "—"}</td>
                      <td className="px-5 py-3 text-right">
                        <span className={`font-bold ${Number(b.quantity_on_hand) > 0 ? "text-green-700" : "text-red-600"}`}>
                          {Number(b.quantity_on_hand || 0).toLocaleString()}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-right text-slate-600">
                        {formatCurrency(Number(b.quantity_on_hand) * Number(b.product_variant?.selling_price || 0))}
                      </td>
                    </tr>
                  ))}
                  {(data.balances || []).length === 0 && (
                    <tr><td colSpan="6" className="p-8 text-center text-slate-500">No inventory data.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function ProcurementReportPanel({ data, onRun, loading }) {
  return (
    <div className="space-y-5">
      <button onClick={onRun} disabled={loading}
        className="inline-flex items-center gap-2 rounded-xl bg-quantum px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60">
        <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
        {loading ? "Loading…" : "Run Report"}
      </button>

      {data && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <KpiCard label="Purchase Orders" value={Number(data.purchase_order_count || 0).toLocaleString()} />
            <KpiCard label="Total PO Value" value={formatCurrency(data.purchase_order_total)} />
            <KpiCard label="Open Orders" value={Number(data.open_purchase_orders || 0).toLocaleString()} />
            <KpiCard label="Supplier Payments" value={formatCurrency(data.supplier_payments_total)} />
            <KpiCard label="Outstanding Payables" value={formatCurrency(data.outstanding_payables)} />
          </div>

          <div className="overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-sm">
            <div className="border-b border-slate-100 px-5 py-4">
              <h3 className="font-semibold text-ink">Purchase Orders</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-3">PO Number</th>
                    <th className="px-5 py-3">Supplier</th>
                    <th className="px-5 py-3">Store</th>
                    <th className="px-5 py-3">Date</th>
                    <th className="px-5 py-3 text-right">Total</th>
                    <th className="px-5 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(data.orders || []).map((order) => (
                    <tr key={order.id} className="hover:bg-slate-50">
                      <td className="px-5 py-3 font-medium text-ink">{order.po_number || `#${order.id}`}</td>
                      <td className="px-5 py-3 text-slate-600">{order.supplier?.name || "—"}</td>
                      <td className="px-5 py-3 text-slate-600">{order.store?.name || "—"}</td>
                      <td className="px-5 py-3 text-slate-600">{formatDate(order.order_date || order.created_at)}</td>
                      <td className="px-5 py-3 text-right font-semibold text-ink">{formatCurrency(order.grand_total)}</td>
                      <td className="px-5 py-3">
                        <span className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${STATUS_BADGE[order.status] || "bg-slate-100 text-slate-600"}`}>
                          {order.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {(data.orders || []).length === 0 && (
                    <tr><td colSpan="6" className="p-8 text-center text-slate-500">No purchase orders.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function FinancialReportPanel({ data, params, onParamChange, onRun, loading }) {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-3">
        <button onClick={onRun} disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl bg-quantum px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60">
          <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
          {loading ? "Loading…" : "Run Report"}
        </button>
      </div>

      {data && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <KpiCard label="Sales Count" value={Number(data.sales_count || 0).toLocaleString()} />
          <KpiCard label="Revenue" value={formatCurrency(data.revenue)} />
          <KpiCard label="Discounts" value={formatCurrency(data.discounts)} />
          <KpiCard label="Tax Collected" value={formatCurrency(data.tax)} />
          <KpiCard label="Supplier Payments" value={formatCurrency(data.supplier_payments)} />
          <KpiCard label="Net Cash Movement" value={formatCurrency(data.net_cash_movement)} sub="Revenue – Supplier Payments" />
          <KpiCard label="Outstanding Payables" value={formatCurrency(data.outstanding_payables)} />
        </div>
      )}
    </div>
  );
}

function LowStockPanel({ data, onRun, loading }) {
  return (
    <div className="space-y-5">
      <button onClick={onRun} disabled={loading}
        className="inline-flex items-center gap-2 rounded-xl bg-quantum px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60">
        <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
        {loading ? "Loading…" : "Run Report"}
      </button>

      {data !== null && (
        <div className="overflow-hidden rounded-2xl border border-orange-100 bg-white shadow-sm">
          <div className="border-b border-orange-100 bg-orange-50 px-5 py-4">
            <h3 className="font-semibold text-orange-700">
              {(data || []).length} product variant(s) at or below reorder level
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Product</th>
                  <th className="px-5 py-3">Variant / SKU</th>
                  <th className="px-5 py-3">Location</th>
                  <th className="px-5 py-3">Store</th>
                  <th className="px-5 py-3 text-right">On Hand</th>
                  <th className="px-5 py-3 text-right">Reorder Level</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(data || []).map((item) => (
                  <tr key={item.id} className="hover:bg-orange-50/40">
                    <td className="px-5 py-3 font-medium text-ink">{item.product_variant?.product?.name || "—"}</td>
                    <td className="px-5 py-3 text-slate-600">
                      {item.product_variant?.variant_name || "—"}
                      {item.product_variant?.sku ? ` · ${item.product_variant.sku}` : ""}
                    </td>
                    <td className="px-5 py-3 text-slate-600">{item.stock_location?.name || "—"}</td>
                    <td className="px-5 py-3 text-slate-600">{item.stock_location?.store?.name || "—"}</td>
                    <td className="px-5 py-3 text-right font-bold text-red-600">
                      {Number(item.quantity_on_hand || 0).toLocaleString()}
                    </td>
                    <td className="px-5 py-3 text-right text-slate-600">
                      {Number(item.reorder_level || 0).toLocaleString()}
                    </td>
                  </tr>
                ))}
                {(data || []).length === 0 && (
                  <tr>
                    <td colSpan="6" className="p-8 text-center text-green-600">
                      All products are above reorder level. 
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

function CashReconPanel({ data, onRun, loading }) {
  return (
    <div className="space-y-5">
      <button onClick={onRun} disabled={loading}
        className="inline-flex items-center gap-2 rounded-xl bg-quantum px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60">
        <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
        {loading ? "Loading…" : "Run Report"}
      </button>

      {data && (
        <div className="overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-4">
            <h3 className="font-semibold text-ink">Closed POS Sessions</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Register</th>
                  <th className="px-5 py-3">Store</th>
                  <th className="px-5 py-3">Cashier</th>
                  <th className="px-5 py-3">Opening</th>
                  <th className="px-5 py-3">Cash Sales</th>
                  <th className="px-5 py-3">Expected</th>
                  <th className="px-5 py-3">Closing</th>
                  <th className="px-5 py-3 text-right">Discrepancy</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(data || []).map((session) => {
                  const disc = Number(session.discrepancy || 0);
                  return (
                    <tr key={session.session_id} className="hover:bg-slate-50">
                      <td className="px-5 py-3 font-medium text-ink">{session.register}</td>
                      <td className="px-5 py-3 text-slate-600">{session.store}</td>
                      <td className="px-5 py-3 text-slate-600">{session.cashier}</td>
                      <td className="px-5 py-3">{formatCurrency(session.opening_balance)}</td>
                      <td className="px-5 py-3">{formatCurrency(session.cash_sales_total)}</td>
                      <td className="px-5 py-3">{formatCurrency(session.expected_cash_balance)}</td>
                      <td className="px-5 py-3">{formatCurrency(session.closing_balance)}</td>
                      <td className="px-5 py-3 text-right">
                        <span className={`font-bold ${disc >= 0 ? "text-green-600" : "text-red-600"}`}>
                          {disc >= 0 ? "+" : ""}{formatCurrency(disc)}
                        </span>
                      </td>
                    </tr>
                  );
                })}
                {(data || []).length === 0 && (
                  <tr><td colSpan="8" className="p-8 text-center text-slate-500">No closed sessions found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

/* ──────────────────────── Main page ──────────────────────── */

export default function ReportsPage() {
  const { can } = usePermission();
  const [activeReport, setActiveReport] = useState("sales");
  const [data, setData] = useState({});
  const [loading, setLoading] = useState({});
  const [errors, setErrors] = useState({});
  const [params, setParams] = useState({ start_date: "", end_date: "" });

  const setParam = (field, value) =>
    setParams((prev) => ({ ...prev, [field]: value }));

  const run = async (reportKey) => {
    if (params.start_date && params.end_date && params.end_date < params.start_date) {
      setErrors((prev) => ({ ...prev, [reportKey]: "End date must be on or after start date." }));
      return;
    }
    setLoading((prev) => ({ ...prev, [reportKey]: true }));
    setErrors((prev) => ({ ...prev, [reportKey]: null }));
    try {
      let result;
      if (reportKey === "sales") result = await reportService.sales(params);
      else if (reportKey === "inventory") result = await reportService.inventory(params);
      else if (reportKey === "procurement") result = await reportService.procurement(params);
      else if (reportKey === "financial") result = await reportService.financial(params);
      else if (reportKey === "lowStock") result = await reportService.lowStock(params);
      else if (reportKey === "cashRecon") result = await reportService.cashReconciliation(params);
      setData((prev) => ({ ...prev, [reportKey]: result }));
    } catch (requestError) {
      setErrors((prev) => ({
        ...prev,
        [reportKey]: requestError?.response?.data?.message || "Unable to load report.",
      }));
    } finally {
      setLoading((prev) => ({ ...prev, [reportKey]: false }));
    }
  };

  if (!can("view reports")) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
          <AlertCircle className="mx-auto text-red-500" size={32} />
          <p className="mt-3 font-semibold text-ink">Access Denied</p>
          <p className="mt-1 text-sm text-slate-500">You do not have permission to view reports.</p>
        </div>
      </div>
    );
  }

  const active = REPORTS.find((r) => r.key === activeReport);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-quantum">
          Administration
        </p>
        <h1 className="mt-1 text-2xl font-bold text-ink">Reports & Analytics</h1>
        <p className="mt-1 text-sm text-slate-500">
          Comprehensive business intelligence across all operations.
        </p>
      </div>

      {/* Shared date range applies to every report type. */}
      <div className="rounded-2xl border border-blue-100 bg-white p-4 shadow-sm">
        <div className="mb-3">
          <h2 className="text-sm font-semibold text-ink">Report date range</h2>
          <p className="mt-1 text-xs text-slate-500">Choose a start and end date (DD/MM/YYYY – DD/MM/YYYY). The selected range is applied to every report.</p>
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <label className="text-xs font-medium text-slate-600">From
            <input type="date" value={params.start_date} onChange={(e) => setParam("start_date", e.target.value)} className="mt-1 block rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-quantum"/>
          </label>
          <label className="text-xs font-medium text-slate-600">To
            <input type="date" value={params.end_date} min={params.start_date || undefined} onChange={(e) => setParam("end_date", e.target.value)} className="mt-1 block rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-quantum"/>
          </label>
          <button type="button" onClick={() => { setParam("start_date", ""); setParam("end_date", ""); }} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50">Clear dates</button>
        </div>
      </div>

      {/* Report type selector */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {REPORTS.map((report) => {
          const Icon = report.icon;
          const isActive = activeReport === report.key;
          return (
            <button
              key={report.key}
              onClick={() => setActiveReport(report.key)}
              className={`flex flex-col items-center gap-2 rounded-2xl border-2 p-4 text-center transition ${
                isActive
                  ? "border-quantum bg-quantum/5"
                  : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              <div className={`rounded-xl p-2 ${isActive ? "bg-quantum text-white" : `${report.bg} ${report.color}`}`}>
                <Icon size={20} />
              </div>
              <span className={`text-xs font-semibold ${isActive ? "text-quantum" : "text-slate-600"}`}>
                {report.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Active report panel */}
      <div className="rounded-2xl border border-blue-100 bg-white p-6 shadow-sm">
        <div className="mb-5 flex items-center gap-3 border-b border-slate-100 pb-5">
          {active && (
            <div className={`rounded-xl ${active.bg} p-2`}>
              <active.icon size={20} className={active.color} />
            </div>
          )}
          <div>
            <h2 className="font-bold text-ink">{active?.label}</h2>
            <p className="text-xs text-slate-500">
              {activeReport === "sales" && "Sales volume, revenue and transaction history"}
              {activeReport === "inventory" && "Stock balances updated during the selected period and their current valuation"}
              {activeReport === "procurement" && "Purchase orders and supplier payment summary"}
              {activeReport === "financial" && "Revenue vs expenditure and cash movement"}
              {activeReport === "lowStock" && "Low-stock balances updated during the selected period"}
              {activeReport === "cashRecon" && "Cash drawer balances for closed POS sessions"}
            </p>
          </div>
        </div>

        {errors[activeReport] && (
          <div className="mb-4 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={16} className="mt-0.5 shrink-0" />
            {errors[activeReport]}
          </div>
        )}

        {activeReport === "sales" && (
          <SalesReportPanel
            data={data.sales}
            params={params.sales || {}}
            onParamChange={(field, val) => setParam("sales", field, val)}
            onRun={() => run("sales")}
            loading={!!loading.sales}
          />
        )}
        {activeReport === "inventory" && (
          <InventoryReportPanel
            data={data.inventory}
            onRun={() => run("inventory")}
            loading={!!loading.inventory}
          />
        )}
        {activeReport === "procurement" && (
          <ProcurementReportPanel
            data={data.procurement}
            onRun={() => run("procurement")}
            loading={!!loading.procurement}
          />
        )}
        {activeReport === "financial" && (
          <FinancialReportPanel
            data={data.financial}
            params={params.financial || {}}
            onParamChange={(field, val) => setParam("financial", field, val)}
            onRun={() => run("financial")}
            loading={!!loading.financial}
          />
        )}
        {activeReport === "lowStock" && (
          <LowStockPanel
            data={data.lowStock !== undefined ? data.lowStock : null}
            onRun={() => run("lowStock")}
            loading={!!loading.lowStock}
          />
        )}
        {activeReport === "cashRecon" && (
          <CashReconPanel
            data={data.cashRecon}
            onRun={() => run("cashRecon")}
            loading={!!loading.cashRecon}
          />
        )}
      </div>
    </div>
  );
}
