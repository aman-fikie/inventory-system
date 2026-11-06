export default function GoodsReceiptStatus({ status = "draft" }) {
  const key = String(status).toLowerCase();

  const style =
    key === "posted"
      ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
      : key === "cancelled"
        ? "bg-rose-50 text-rose-700 ring-rose-200"
        : "bg-amber-50 text-amber-700 ring-amber-200";

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ring-1 ring-inset ${style}`}
    >
      {key.replaceAll("_", " ")}
    </span>
  );
}
