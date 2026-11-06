import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import SupplierForm from "../components/SupplierForm";

import {
  fetchSupplierById,
  updateSupplier,
  clearSelectedSupplier,
} from "../supplierSlice";

export default function EditSupplierPage() {
  const { id } = useParams();

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { selectedSupplier, detailsLoading, saving, detailsError } =
    useSelector((state) => state.suppliers);

  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    dispatch(clearSelectedSupplier());
    dispatch(fetchSupplierById(id));

    return () => {
      dispatch(clearSelectedSupplier());
    };
  }, [dispatch, id]);

  const handleUpdate = async (supplierData) => {
    setSubmitError("");

    try {
      await dispatch(
        updateSupplier({
          id,
          supplierData,
        }),
      ).unwrap();

      navigate(`/dashboard/suppliers/${id}`);
    } catch (error) {
      setSubmitError(
        typeof error === "string" ? error : "Unable to update supplier.",
      );
    }
  };

  if (detailsLoading) {
    return (
      <div className="rounded-xl bg-white p-8 text-slate-500">
        Loading supplier information...
      </div>
    );
  }

  if (!selectedSupplier) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-red-700">
        {detailsError || "Supplier not found."}

        <div className="mt-4">
          <Link to="/dashboard/suppliers" className="font-semibold underline">
            Return to suppliers
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <Link
          to={`/dashboard/suppliers/${id}`}
          className="text-sm font-semibold text-blue-600 hover:underline"
        >
          Back to supplier details
        </Link>

        <h1 className="mt-3 text-2xl font-bold text-slate-900">
          Edit Supplier
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Update {selectedSupplier.name}'s information.
        </p>
      </div>

      {submitError && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {submitError}
        </div>
      )}

      <SupplierForm
        mode="edit"
        initialData={selectedSupplier}
        onSubmit={handleUpdate}
        loading={saving}
      />
    </div>
  );
}
