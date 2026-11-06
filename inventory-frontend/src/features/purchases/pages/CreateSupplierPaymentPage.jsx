import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";

import { ArrowLeft } from "lucide-react";

import { createSupplierPayment } from "../purchaseSlice";
import SupplierPaymentForm from "../components/SupplierPaymentForm";

export default function CreateSupplierPaymentPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { saving } = useSelector((state) => state.purchases);

  const submit = async (payload) => {
    try {
      await dispatch(createSupplierPayment(payload)).unwrap();

      navigate("/dashboard/supplier-payments");
    } catch (error) {
      window.alert(
        typeof error === "string"
          ? error
          : "Could not record supplier payment.",
      );
    }
  };

  return (
    <div className="space-y-6">
      <Link
        to="/dashboard/supplier-payments"
        className="inline-flex items-center gap-2 text-sm text-slate-500"
      >
        <ArrowLeft size={16} />
        Supplier payments
      </Link>

      <div>
        <p className="text-sm font-semibold text-quantum">ACCOUNTS PAYABLE</p>

        <h1 className="mt-1 text-2xl font-bold">Record supplier payment</h1>

        <p className="mt-1 text-sm text-slate-500">
          Record an outgoing payment. Supplier balances are calculated by the
          backend.
        </p>
      </div>

      <SupplierPaymentForm onSubmit={submit} submitting={saving} />
    </div>
  );
}
