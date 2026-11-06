import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import {
  clearCurrentPurchaseOrder,
  fetchPurchaseOrder,
  updatePurchaseOrder,
} from "../purchaseSlice";

import PurchaseOrderForm from "../components/PurchaseOrderForm";

export default function EditPurchaseOrderPage() {
  const { id } = useParams();

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { currentPurchaseOrder, loading, saving } = useSelector(
    (state) => state.purchases,
  );

  useEffect(() => {
    dispatch(fetchPurchaseOrder(id));

    return () => {
      dispatch(clearCurrentPurchaseOrder());
    };
  }, [dispatch, id]);

  const submit = async (payload) => {
    try {
      await dispatch(
        updatePurchaseOrder({
          id,
          payload,
        }),
      ).unwrap();

      navigate(`/dashboard/purchases/${id}`);
    } catch (error) {
      window.alert(
        typeof error === "string" ? error : "Unable to update purchase order.",
      );
    }
  };

  if (loading || !currentPurchaseOrder) {
    return <div className="p-8 text-slate-500">Loading purchase order…</div>;
  }

  if (currentPurchaseOrder.status !== "pending") {
    return (
      <div className="rounded-2xl bg-white p-8">
        <p className="font-semibold">
          Only pending purchase orders can be edited.
        </p>

        <Link
          className="mt-3 inline-block text-quantum"
          to={`/dashboard/purchases/${id}`}
        >
          Return to order
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        to={`/dashboard/purchases/${id}`}
        className="inline-flex items-center gap-2 text-sm text-slate-500"
      >
        <ArrowLeft size={16} />
        Back to details
      </Link>

      <h1 className="text-2xl font-bold">
        Edit {currentPurchaseOrder.po_number}
      </h1>

      <PurchaseOrderForm
        initialData={currentPurchaseOrder}
        onSubmit={submit}
        submitting={saving}
        submitLabel="Update purchase order"
      />
    </div>
  );
}
