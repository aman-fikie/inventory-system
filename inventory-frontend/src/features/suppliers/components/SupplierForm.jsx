import { useState } from "react";
import { Save, X } from "lucide-react";

const emptyForm = {
  name: "",
  contact_person: "",
  phone: "",
  email: "",
  address: "",
  opening_balance: "0",
  is_active: true,
};

const buildFormFromInitialData = (initialData) => {
  if (!initialData) {
    return emptyForm;
  }

  return {
    name: initialData.name || "",
    contact_person: initialData.contact_person || "",
    phone: initialData.phone || "",
    email: initialData.email || "",
    address: initialData.address || "",
    opening_balance: initialData.opening_balance ?? "0",
    is_active:
      initialData.is_active === true ||
      initialData.is_active === 1 ||
      initialData.is_active === "1" ||
      initialData.is_active === "true",
  };
};

export default function SupplierForm({
  initialData,
  onSubmit,
  loading,
  mode = "create",
}) {
  const formKey = `${mode}-${initialData?.id ?? "new"}`;

  return (
    <SupplierFormContent
      key={formKey}
      initialData={initialData}
      onSubmit={onSubmit}
      loading={loading}
      mode={mode}
    />
  );
}

function SupplierFormContent({ initialData, onSubmit, loading, mode }) {
  const [form, setForm] = useState(() => buildFormFromInitialData(initialData));
  const [errors, setErrors] = useState({});

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: "",
    }));
  };

  const validate = () => {
    const nextErrors = {};

    if (!form.name.trim()) {
      nextErrors.name = "Supplier name is required.";
    } else if (form.name.trim().length > 120) {
      nextErrors.name = "Maximum 120 characters allowed.";
    }

    if (form.contact_person.length > 100) {
      nextErrors.contact_person = "Maximum 100 characters.";
    }

    if (form.phone.length > 30) {
      nextErrors.phone = "Maximum 30 characters.";
    }

    if (form.email.length > 100) {
      nextErrors.email = "Maximum 100 characters.";
    }

    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      nextErrors.email = "Enter a valid email address.";
    }

    if (mode === "create") {
      const openingBalance = Number(form.opening_balance);

      if (!Number.isFinite(openingBalance) || openingBalance < 0) {
        nextErrors.opening_balance = "Opening balance must be zero or greater.";
      }
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!validate()) return;

    const payload = {
      name: form.name.trim(),
      contact_person: form.contact_person.trim() || null,
      phone: form.phone.trim() || null,
      email: form.email.trim() || null,
      address: form.address.trim() || null,
      is_active: form.is_active,
    };

    // Opening balance is accepted only when creating.
    if (mode === "create") {
      payload.opening_balance = Number(form.opening_balance);
    }

    onSubmit(payload);
  };

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-[#2457FF] focus:ring-2 focus:ring-blue-100";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-bold text-slate-900">
          Supplier information
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Enter the supplier's business and contact details.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Supplier name *
            </label>

            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              maxLength={120}
              placeholder="Enter supplier name"
              className={inputClass}
            />

            {errors.name && (
              <p className="mt-1 text-xs text-red-600">{errors.name}</p>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Contact person
            </label>

            <input
              type="text"
              name="contact_person"
              value={form.contact_person}
              onChange={handleChange}
              maxLength={100}
              placeholder="Contact person's name"
              className={inputClass}
            />

            {errors.contact_person && (
              <p className="mt-1 text-xs text-red-600">
                {errors.contact_person}
              </p>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Phone number
            </label>

            <input
              type="tel"
              name="phone"
              value={form.phone}
              onChange={handleChange}
              maxLength={30}
              placeholder="Enter phone number"
              className={inputClass}
            />

            {errors.phone && (
              <p className="mt-1 text-xs text-red-600">{errors.phone}</p>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Email address
            </label>

            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              maxLength={100}
              placeholder="supplier@example.com"
              className={inputClass}
            />

            {errors.email && (
              <p className="mt-1 text-xs text-red-600">{errors.email}</p>
            )}
          </div>

          <div className="md:col-span-2">
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Business address
            </label>

            <textarea
              name="address"
              value={form.address}
              onChange={handleChange}
              rows={3}
              placeholder="Enter business address"
              className={inputClass}
            />
          </div>

          {mode === "create" && (
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Opening balance
              </label>

              <input
                type="number"
                name="opening_balance"
                value={form.opening_balance}
                onChange={handleChange}
                min="0"
                step="0.01"
                className={inputClass}
              />

              {errors.opening_balance && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.opening_balance}
                </p>
              )}

              <p className="mt-1 text-xs text-slate-500">
                The backend initializes the current balance using this amount.
              </p>
            </div>
          )}

          <div className="flex items-center gap-3 self-center">
            <input
              id="supplier-active"
              type="checkbox"
              name="is_active"
              checked={form.is_active}
              onChange={handleChange}
              className="h-4 w-4 accent-blue-600"
            />

            <label
              htmlFor="supplier-active"
              className="text-sm font-semibold text-slate-700"
            >
              Active supplier
            </label>
          </div>
        </div>
      </section>

      <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
        <button
          type="button"
          onClick={() => window.history.back()}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          <X size={17} />
          Cancel
        </button>

        <button
          type="submit"
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-xl bg-quantum px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
        >
          <Save size={17} />

          {loading
            ? "Saving..."
            : mode === "create"
              ? "Create Supplier"
              : "Save Changes"}
        </button>
      </div>
    </form>
  );
}
