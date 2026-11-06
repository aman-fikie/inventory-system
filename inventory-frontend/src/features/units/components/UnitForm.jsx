import { useState } from "react";
import { Save } from "lucide-react";

const createEmptyForm = () => ({
  name: "",
  code: "",
  is_active: true,
});

const createForm = (initialData) =>
  initialData
    ? {
        name: initialData.name ?? "",
        code: initialData.code ?? "",
        is_active: Boolean(initialData.is_active),
      }
    : createEmptyForm();

const inputClass =
  "w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-quantum focus:ring-4 focus:ring-blue-100";

export default function UnitForm({ initialData, onSubmit, onCancel, saving }) {
  const [form, setForm] = useState(() => createForm(initialData));
  const [previousInitialData, setPreviousInitialData] = useState(initialData);
  const [error, setError] = useState("");

  if (previousInitialData !== initialData) {
    setPreviousInitialData(initialData);
    setForm(createForm(initialData));
  }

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
        code: form.code.trim(),
        is_active: form.is_active,
      });
    } catch (err) {
      const errors = err.response?.data?.errors;
      setError(
        errors
          ? Object.values(errors).flat().join(" ")
          : err.response?.data?.message || "Unable to save unit.",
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
          Unit name *
        </span>
        <input
          name="name"
          value={form.name}
          onChange={change}
          required
          maxLength={80}
          placeholder="e.g. Piece"
          className={inputClass}
        />
      </label>

      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-slate-700">
          Unit code *
        </span>
        <input
          name="code"
          value={form.code}
          onChange={change}
          required
          maxLength={30}
          placeholder="e.g. pcs"
          className={inputClass}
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
        Active unit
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
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-quantum px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
        >
          <Save size={16} />
          {saving ? "Saving..." : "Save unit"}
        </button>
      </div>
    </form>
  );
}
