import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import SupplierForm from "../components/SupplierForm";
import { createSupplier } from "../supplierSlice";

export default function CreateSupplierPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { saving } = useSelector((state) => state.suppliers);

  const [error, setError] = useState("");

  const handleCreate = async (supplierData) => {
    setError("");

    try {
      const supplier = await dispatch(createSupplier(supplierData)).unwrap();

      navigate(`/dashboard/suppliers/${supplier.id}`);
    } catch (error) {
      setError(
        typeof error === "string" ? error : "Unable to create supplier.",
      );
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <Link
          to="/dashboard/suppliers"
          className="text-sm font-semibold text-blue-600 hover:underline"
        >
          Procurement / Suppliers
        </Link>

        <h1 className="mt-3 text-2xl font-bold text-slate-900">
          Add New Supplier
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Register a new supplier in your inventory system.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <SupplierForm mode="create" onSubmit={handleCreate} loading={saving} />
    </div>
  );
}
