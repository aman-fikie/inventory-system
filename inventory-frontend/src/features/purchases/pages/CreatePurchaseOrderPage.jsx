import { useDispatch, useSelector } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import { createPurchaseOrder } from "../purchaseSlice";
import PurchaseOrderForm from "../components/PurchaseOrderForm";

export default function CreatePurchaseOrderPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { saving } = useSelector((state) => state.purchases);

  const submit = async (payload) => {
    try {
      const result = await dispatch(createPurchaseOrder(payload)).unwrap();

      const id = result.id || result.data?.id;

      if (!id) {
        throw new Error(
          "The API did not return the created purchase order ID.",
        );
      }

      navigate(`/dashboard/purchases/${id}`);
    } catch (error) {
      window.alert(
        typeof error === "string"
          ? error
          : error.message ||
              "Unable to create purchase order. Check the required fields and API response.",
      );
    }
  };

  return (
    <div className="space-y-6">
      <Link
        to="/dashboard/purchases"
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-quantum"
      >
        <ArrowLeft size={16} />
        Back to purchase orders
      </Link>

      <div>
        <p className="text-sm font-semibold text-quantum">PROCUREMENT / NEW</p>

        <h1 className="mt-1 text-2xl font-bold">Create purchase order</h1>

        <p className="mt-1 text-sm text-slate-500">
          Prepare an order for supplier approval.
        </p>
      </div>

      <PurchaseOrderForm onSubmit={submit} submitting={saving} />
    </div>
  );
}
