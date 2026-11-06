import { useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { useDispatch, useSelector } from "react-redux";

import { ArrowLeft, CheckCircle2, FilePlus2, Pencil } from "lucide-react";

import {
  approvePurchaseOrder,
  clearCurrentPurchaseOrder,
  fetchPurchaseOrder,
} from "../purchaseSlice";

import PurchaseOrderStatus from "../components/PurchaseOrderStatus";

const money = (value) =>
  Number(value || 0).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export default function PurchaseOrderDetailsPage() {
  const { id } = useParams();

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const {
    currentPurchaseOrder: order,
    loading,
    saving,
  } = useSelector((state) => state.purchases);

  useEffect(() => {
    dispatch(fetchPurchaseOrder(id));

    return () => {
      dispatch(clearCurrentPurchaseOrder());
    };
  }, [dispatch, id]);

  const approve = async () => {
    if (!window.confirm("Approve this purchase order?")) {
      return;
    }

    try {
      await dispatch(approvePurchaseOrder(id)).unwrap();

      dispatch(fetchPurchaseOrder(id));
    } catch (error) {
      window.alert(typeof error === "string" ? error : "Approval failed.");
    }
  };

  if (loading || !order) {
    return <div className="p-8 text-slate-500">Loading purchase order…</div>;
  }

  const items = order.items || order.purchase_order_items || [];

  return (
    <div className="space-y-6">
      <Link
        to="/dashboard/purchases"
        className="inline-flex items-center gap-2 text-sm text-slate-500"
      >
        <ArrowLeft size={16} />
        Purchase orders
      </Link>

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-blue-100 bg-linear-to-br from-white to-blue-50 p-6 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold text-quantum">PURCHASE ORDER</p>

          <h1 className="mt-1 text-2xl font-bold">
            {order.po_number || `PO-${order.id}`}
          </h1>

          <div className="mt-3">
            <PurchaseOrderStatus status={order.status} />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {order.status === "pending" && (
            <>
              <Link
                to={`/dashboard/purchases/${id}/edit`}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold"
              >
                <Pencil size={16} />
                Edit
              </Link>

              <button
                onClick={approve}
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-quantum px-4 py-2.5 text-sm font-semibold text-white"
              >
                <CheckCircle2 size={16} />

                {saving ? "Approving…" : "Approve PO"}
              </button>
            </>
          )}

          {["approved", "partially_received"].includes(order.status) && (
            <button
              onClick={() =>
                navigate(
                  `/dashboard/goods-receipts/create?purchase_order_id=${id}`,
                )
              }
              className="inline-flex items-center gap-2 rounded-xl bg-quantum px-4 py-2.5 text-sm font-semibold text-white"
            >
              <FilePlus2 size={16} />
              Receive goods
            </button>
          )}
        </div>
      </div>

      {/* Information cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Info label="Supplier" value={order.supplier?.name} />

        <Info label="Store" value={order.store?.name} />

        <Info label="Order date" value={order.order_date} />

        <Info
          label="Expected delivery"
          value={order.expected_delivery_date || "Not specified"}
        />

        <Info label="Subtotal" value={money(order.subtotal)} />

        <Info label="Grand total" value={money(order.grand_total)} />
      </div>

      {/* Order items */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="border-b p-5">
          <h2 className="font-bold">Ordered items</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-162.5 text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                {[
                  "Variant",
                  "Ordered",
                  "Received",
                  "Unit cost",
                  "Line subtotal",
                ].map((heading) => (
                  <th key={heading} className="px-5 py-3">
                    {heading}
                  </th>
                ))}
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

                  <td className="px-5 py-4">{item.quantity_ordered}</td>

                  <td className="px-5 py-4">{item.quantity_received || 0}</td>

                  <td className="px-5 py-4">{money(item.unit_cost)}</td>

                  <td className="px-5 py-4">{money(item.subtotal)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {order.notes && (
        <div className="rounded-2xl bg-white p-5">
          <h3 className="font-bold">Notes</h3>

          <p className="mt-2 text-sm text-slate-600">{order.notes}</p>
        </div>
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
