import { useState } from "react";
import { Save } from "lucide-react";

const createEmptyBrand = () => ({
  name: "",
  description: "",
  is_active: true,
});

const toFormState = (initialData) =>
  initialData
    ? {
        name: initialData.name ?? "",
        description: initialData.description ?? "",
        is_active: Boolean(initialData.is_active),
      }
    : createEmptyBrand();

const inputClass =
  "w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-quantum focus:ring-4 focus:ring-blue-100";

export default function BrandForm({ initialData, onSubmit, onCancel, saving }) {
  const [form, setForm] = useState(() => toFormState(initialData));
  const [error, setError] = useState("");

  const change = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((old) => ({
      ...old,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    try {
      await onSubmit({
        name: form.name.trim(),
        description: form.description.trim() || null,
        is_active: form.is_active,
      });
    } catch (err) {
      const errors = err.response?.data?.errors;
      setError(
        errors
          ? Object.values(errors).flat().join(" ")
          : err.response?.data?.message || "Unable to save brand.",
      );
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      {error && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>
      )}

      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-slate-700">
          Brand name *
        </span>
        <input
          name="name"
          value={form.name}
          onChange={change}
          required
          maxLength={120}
          className={inputClass}
          placeholder="e.g. Samsung"
        />
      </label>

      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-slate-700">
          Description
        </span>
        <textarea
          name="description"
          value={form.description}
          onChange={change}
          rows={3}
          className={inputClass}
          placeholder="Describe this brand..."
        />
      </label>

      <label className="flex items-center gap-2 text-sm text-slate-700">
        <input
          type="checkbox"
          name="is_active"
          checked={form.is_active}
          onChange={change}
          className="accent-quantum"
        />
        Active brand
      </label>

      <div className="flex justify-end gap-2 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold"
        >
          Cancel
        </button>
        <button
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-quantum px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
        >
          <Save size={16} /> {saving ? "Saving..." : "Save brand"}
        </button>
      </div>
    </form>
  );
}
