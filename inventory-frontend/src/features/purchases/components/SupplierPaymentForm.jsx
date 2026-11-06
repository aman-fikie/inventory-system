import { useEffect, useState } from "react";
import purchaseService from "../purchaseService";

const inputClass =
  "mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-quantum focus:ring-4 focus:ring-blue-100";

export default function SupplierPaymentForm({ onSubmit, submitting }) {
  const [suppliers, setSuppliers] = useState([]);

  const [form, setForm] = useState({
    supplier_id: "",
    purchase_order_id: "",
    amount: "",
    payment_method: "cash",
    payment_reference: "",
    payment_date: new Date().toISOString().slice(0, 10),
    notes: "",
  });

  const [error, setError] = useState("");

  useEffect(() => {
    purchaseService
      .getSuppliers()
      .then(setSuppliers)
      .catch((error) => {
        setError(error.response?.data?.message || "Could not load suppliers.");
      });
  }, []);

  const set = (key, value) => {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  const submit = (event) => {
    event.preventDefault();

    onSubmit({
      ...form,
      supplier_id: Number(form.supplier_id),

      purchase_order_id: form.purchase_order_id
        ? Number(form.purchase_order_id)
        : null,

      amount: Number(form.amount),
    });
  };

  return (
    <form
      onSubmit={submit}
      className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      {error && (
        <p className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
          {error}
        </p>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <label className="text-sm font-semibold">
          Supplier
          <select
            required
            value={form.supplier_id}
            onChange={(event) => set("supplier_id", event.target.value)}
            className={inputClass}
          >
            <option value="">Select supplier</option>

            {suppliers.map((supplier) => (
              <option key={supplier.id} value={supplier.id}>
                {supplier.name}
              </option>
            ))}
          </select>
        </label>

        <label className="text-sm font-semibold">
          Purchase order ID (optional)
          <input
            type="number"
            min="1"
            value={form.purchase_order_id}
            onChange={(event) => set("purchase_order_id", event.target.value)}
            className={inputClass}
          />
        </label>

        <label className="text-sm font-semibold">
          Amount
          <input
            required
            type="number"
            min="0.01"
            step="0.01"
            value={form.amount}
            onChange={(event) => set("amount", event.target.value)}
            className={inputClass}
          />
        </label>

        <label className="text-sm font-semibold">
          Payment method
          <select
            value={form.payment_method}
            onChange={(event) => set("payment_method", event.target.value)}
            className={inputClass}
          >
            <option value="cash">Cash</option>
            <option value="bank_transfer">Bank transfer</option>
            <option value="check">Check</option>
          </select>
        </label>

        <label className="text-sm font-semibold">
          Reference number
          <input
            value={form.payment_reference}
            onChange={(event) => set("payment_reference", event.target.value)}
            className={inputClass}
          />
        </label>

        <label className="text-sm font-semibold">
          Payment date
          <input
            required
            type="date"
            value={form.payment_date}
            onChange={(event) => set("payment_date", event.target.value)}
            className={inputClass}
          />
        </label>

        <label className="text-sm font-semibold md:col-span-2">
          Notes
          <textarea
            rows="3"
            value={form.notes}
            onChange={(event) => set("notes", event.target.value)}
            className={inputClass}
          />
        </label>
      </div>

      <div className="flex justify-end">
        <button
          disabled={submitting}
          className="rounded-xl bg-quantum px-5 py-3 font-semibold text-white disabled:opacity-50"
        >
          {submitting ? "Recording…" : "Record payment"}
        </button>
      </div>
    </form>
  );
}
