import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import CustomerForm from "../components/CustomerForm";
import customerService from "../customerService";

export default function CreateCustomerPage() {
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleCreate = async (payload) => {
    setSaving(true);
    setError("");

    try {
      const customer = await customerService.createCustomer(payload);
      navigate(`/dashboard/customers/${customer.id}`);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || "Unable to create customer.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Link to="/dashboard/customers" className="text-sm font-semibold text-quantum">
        Customers
      </Link>
      <h1 className="text-2xl font-bold text-ink">Add customer</h1>
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}
      <CustomerForm onSubmit={handleCreate} loading={saving} />
    </div>
  );
}
