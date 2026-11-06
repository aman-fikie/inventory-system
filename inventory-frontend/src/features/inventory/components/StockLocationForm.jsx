import { useState } from "react";
import { Save, MapPin, Building2 } from "lucide-react";

const initialValues = {
  store_id: "",
  name: "",
  code: "",
  description: "",
  location_type: "",
  is_active: true,
};

const getFormValues = (data) => {
  if (!data) return initialValues;

  return {
    store_id: data.store_id ?? data.store?.id ?? "",
    name: data.name ?? "",
    code: data.code ?? "",
    description: data.description ?? "",
    location_type: data.location_type ?? "",
    is_active:
      data.is_active === true || data.is_active === 1 || data.is_active === "1",
  };
};

export default function StockLocationForm({
  stores = [],
  initialData = null,
  onSubmit,
  submitting = false,
}) {
  const [form, setForm] = useState(() => getFormValues(initialData));
  const [previousInitialData, setPreviousInitialData] = useState(initialData);
  const [error, setError] = useState("");

  if (initialData !== previousInitialData) {
    setPreviousInitialData(initialData);
    setForm(getFormValues(initialData));
  }

  const updateField = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!form.store_id || !form.name.trim()) {
      setError("Store and location name are required.");
      return;
    }

    try {
      await onSubmit({
        store_id: Number(form.store_id),
        name: form.name,
        code: form.code,
        description: form.description,
        location_type: form.location_type,
        is_active: form.is_active,
      });
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to save stock location.",
      );
    }
  };

  const inputClass =
    "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#2457FF] focus:ring-4 focus:ring-blue-50";

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-3xl space-y-6 rounded-2xl border border-blue-100 bg-white p-6 shadow-sm"
    >
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div>
        <label className="text-sm font-semibold text-slate-700">Store *</label>

        <div className="relative">
          <Building2
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <select
            value={form.store_id}
            onChange={(event) => updateField("store_id", event.target.value)}
            required
            className={`${inputClass} pl-11`}
          >
            <option value="">Select store</option>

            {stores.map((store) => (
              <option key={store.id} value={store.id}>
                {store.name || store.store_name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="text-sm font-semibold text-slate-700">
          Location name *
        </label>

        <div className="relative">
          <MapPin
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            value={form.name}
            onChange={(event) => updateField("name", event.target.value)}
            placeholder="Example: Main Warehouse"
            required
            className={`${inputClass} pl-11`}
          />
        </div>
      </div>
      <div>
        <label
          htmlFor="location_type"
          className="mb-2 block text-sm font-medium text-gray-700"
        >
          Location Type <span className="text-red-500">*</span>
        </label>

        <select
          id="location_type"
          name="location_type"
          value={form.location_type}
          onChange={(event) => updateField("location_type", event.target.value)}
          required
          className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        >
          <option value="">Select location type</option>
          <option value="shop_floor">Shop Floor</option>
          <option value="warehouse">Warehouse</option>
          <option value="storage_room">Storage Room</option>
        </select>
      </div>

      <div>
        <label className="text-sm font-semibold text-slate-700">
          Location code
        </label>

        <input
          value={form.code}
          onChange={(event) => updateField("code", event.target.value)}
          placeholder="Example: WH-001"
          className={inputClass}
        />
      </div>

      <div>
        <label className="text-sm font-semibold text-slate-700">
          Description
        </label>

        <textarea
          value={form.description}
          onChange={(event) => updateField("description", event.target.value)}
          rows={4}
          placeholder="Describe this stock location..."
          className={inputClass}
        />
      </div>

      <label className="flex items-center gap-3 text-sm font-medium text-slate-700">
        <input
          type="checkbox"
          checked={form.is_active}
          onChange={(event) => updateField("is_active", event.target.checked)}
          className="h-4 w-4 accent-quantum"
        />
        Active location
      </label>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex items-center gap-2 rounded-xl bg-quantum px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
      >
        <Save size={17} />
        {submitting ? "Saving..." : "Save location"}
      </button>
    </form>
  );
}
