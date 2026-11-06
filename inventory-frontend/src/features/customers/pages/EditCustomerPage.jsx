import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import CustomerForm from "../components/CustomerForm";
import customerService from "../customerService";

export default function EditCustomerPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [customer, setCustomer] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    customerService
      .getCustomer(id)
      .then(setCustomer)
      .catch((requestError) => {
        setError(
          requestError.response?.data?.message || "Unable to load customer.",
        );
      });
  }, [id]);

  const handleUpdate = async (payload) => {
    setSaving(true);
    setError("");

    try {
      await customerService.updateCustomer(id, payload);
      navigate(`/dashboard/customers/${id}`);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || "Unable to update customer.",
      );
    } finally {
      setSaving(false);
    }
  };

  if (!customer && !error) {
    return <p className="text-sm text-slate-500">Loading customer...</p>;
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Link to={`/dashboard/customers/${id}`} className="text-sm font-semibold text-quantum">
        Customer details
      </Link>
      <h1 className="text-2xl font-bold text-ink">Edit customer</h1>
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}
      {customer && (
        <CustomerForm
          mode="edit"
          initialData={customer}
          onSubmit={handleUpdate}
          loading={saving}
        />
      )}
    </div>
  );
}
