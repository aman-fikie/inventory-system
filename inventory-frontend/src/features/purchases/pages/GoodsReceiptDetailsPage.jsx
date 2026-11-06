import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";

import { useDispatch, useSelector } from "react-redux";

import { ArrowLeft, CheckCircle2 } from "lucide-react";

import {
  clearCurrentGoodsReceipt,
  fetchGoodsReceipt,
  postGoodsReceipt,
} from "../purchaseSlice";

import GoodsReceiptStatus from "../components/GoodsReceiptStatus";

export default function GoodsReceiptDetailsPage() {
  const { id } = useParams();

  const dispatch = useDispatch();

  const {
    currentGoodsReceipt: receipt,
    loading,
    saving,
  } = useSelector((state) => state.purchases);

  useEffect(() => {
    dispatch(fetchGoodsReceipt(id));

    return () => {
      dispatch(clearCurrentGoodsReceipt());
    };
  }, [dispatch, id]);

  const post = async () => {
    const confirmed = window.confirm(
      "Post this GRN? This operation updates stock balances and should only be done after physical verification.",
    );

    if (!confirmed) return;

    try {
      await dispatch(postGoodsReceipt(id)).unwrap();

      dispatch(fetchGoodsReceipt(id));
    } catch (error) {
      window.alert(typeof error === "string" ? error : "Could not post GRN.");
    }
  };

  if (loading || !receipt) {
    return <div className="p-8 text-slate-500">Loading goods receipt…</div>;
  }

  const items = receipt.items || [];

  return (
    <div className="space-y-6">
      <Link
        to="/dashboard/goods-receipts"
        className="inline-flex items-center gap-2 text-sm text-slate-500"
      >
        <ArrowLeft size={16} />
        Goods receipts
      </Link>

      {/* Receipt header */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-blue-100 bg-linear-to-br from-white to-blue-50 p-6 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold text-quantum">GOODS RECEIPT</p>

          <h1 className="mt-1 text-2xl font-bold">
            {receipt.grn_number || `GRN-${receipt.id}`}
          </h1>

          <div className="mt-3">
            <GoodsReceiptStatus status={receipt.status} />
          </div>
        </div>

        {receipt.status === "draft" && (
          <button
            onClick={post}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-quantum px-4 py-3 text-sm font-semibold text-white"
          >
            <CheckCircle2 size={17} />

            {saving ? "Posting…" : "Post GRN & update stock"}
          </button>
        )}
      </div>

      {/* Receipt information */}
      <div className="grid gap-4 md:grid-cols-3">
        <Info
          label="Purchase order"
          value={
            receipt.purchase_order?.po_number ||
            `PO-${receipt.purchase_order_id}`
          }
        />

        <Info label="Supplier" value={receipt.purchase_order?.supplier?.name} />

        <Info label="Received date" value={receipt.received_date} />

        <Info label="Stock location" value={receipt.stock_location?.name} />

        <Info label="Posted at" value={receipt.posted_at || "Not posted"} />
      </div>

      {/* Received items */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="border-b p-5">
          <h2 className="font-bold">Received items</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Product variant</th>

                <th className="px-5 py-3">Quantity received</th>
              </tr>
            </thead>

            <tbody className="divide-y">
              {items.map((item) => (
                <tr key={item.id}>
                  <td className="px-5 py-4 font-semibold">
                    {item.product_variant?.product?.name ||
                      item.product_variant?.name ||
                      `Variant #${item.product_variant_id}`}
                  </td>

                  <td className="px-5 py-4">{item.quantity_received}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {receipt.status === "draft" && (
        <p className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          This receipt is still a draft. Stock balances have not been changed.
        </p>
      )}
    </div>
  );
}

function Info({ label, value }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4">
      <p className="text-xs font-semibold uppercase text-slate-400">{label}</p>

      <p className="mt-2 font-semibold text-slate-800">{value || "—"}</p>
    </div>
  );
}
