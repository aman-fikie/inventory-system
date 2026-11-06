import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Plus } from "lucide-react";

import { fetchSupplierPayments } from "../purchaseSlice";
import SupplierPaymentTable from "../components/SupplierPaymentTable";

export default function SupplierPaymentsPage() {
  const dispatch = useDispatch();

  const { supplierPayments, loading, error } = useSelector(
    (state) => state.purchases,
  );

  useEffect(() => {
    dispatch(fetchSupplierPayments());
  }, [dispatch]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold text-quantum">ACCOUNTS PAYABLE</p>

          <h1 className="mt-1 text-2xl font-bold">Supplier payments</h1>

          <p className="mt-1 text-sm text-slate-500">
            Review payments recorded against suppliers.
          </p>
        </div>

        <Link
          to="/dashboard/supplier-payments/create"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-quantum px-4 py-3 text-sm font-semibold text-white"
        >
          <Plus size={17} />
          Record payment
        </Link>
      </div>

      {error && (
        <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">
          {String(error)}
        </p>
      )}

      {loading ? (
        <div className="rounded-2xl bg-white p-10 text-center">
          Loading payments…
        </div>
      ) : (
        <SupplierPaymentTable payments={supplierPayments} />
      )}
    </div>
  );
}
