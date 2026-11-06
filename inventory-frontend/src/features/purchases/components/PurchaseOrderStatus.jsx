const styles = {
  pending: "bg-amber-50 text-amber-700 ring-amber-200",
  approved: "bg-blue-50 text-blue-700 ring-blue-200",
  partially_received: "bg-violet-50 text-violet-700 ring-violet-200",
  received: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  cancelled: "bg-rose-50 text-rose-700 ring-rose-200",
};

export default function PurchaseOrderStatus({ status = "pending" }) {
  const key = String(status).toLowerCase();

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ring-1 ring-inset ${
        styles[key] || "bg-slate-100 text-slate-600 ring-slate-200"
      }`}
    >
      {key.replaceAll("_", " ")}
    </span>
  );
}
