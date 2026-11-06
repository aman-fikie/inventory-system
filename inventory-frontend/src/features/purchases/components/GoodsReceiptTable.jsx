import { Eye } from "lucide-react";
import { Link } from "react-router-dom";
import GoodsReceiptStatus from "./GoodsReceiptStatus";

export default function GoodsReceiptTable({ receipts = [] }) {
  if (!receipts.length) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
        No goods receipts found.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
      <table className="w-full min-w-175 text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase text-slate-500">
          <tr>
            {[
              "GRN number",
              "Purchase order",
              "Supplier",
              "Received date",
              "Status",
              "",
            ].map((heading) => (
              <th key={heading} className="px-5 py-4">
                {heading}
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {receipts.map((receipt) => (
            <tr key={receipt.id} className="hover:bg-blue-50/40">
              <td className="px-5 py-4 font-bold">
                {receipt.grn_number || `GRN-${receipt.id}`}
              </td>

              <td className="px-5 py-4">
                {receipt.purchase_order?.po_number ||
                  `PO-${receipt.purchase_order_id}`}
              </td>

              <td className="px-5 py-4">
                {receipt.purchase_order?.supplier?.name || "—"}
              </td>

              <td className="px-5 py-4">{receipt.received_date || "—"}</td>

              <td className="px-5 py-4">
                <GoodsReceiptStatus status={receipt.status} />
              </td>

              <td className="px-5 py-4">
                <Link
                  to={`/dashboard/goods-receipts/${receipt.id}`}
                  className="inline-flex rounded-lg p-2 text-quantum hover:bg-blue-50"
                >
                  <Eye size={17} />
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
