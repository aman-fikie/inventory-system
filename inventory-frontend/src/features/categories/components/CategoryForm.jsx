import { useState } from "react";
import { Save } from "lucide-react";

const empty = {
  parent_id: "",
  name: "",
  slug: "",
  description: "",
  is_active: true,
};

const inputClass =
  "w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-quantum focus:ring-4 focus:ring-blue-100";

const makeSlug = (value) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export default function CategoryForm(props) {
  return (
    <CategoryFormFields
      key={JSON.stringify(props.initialData ?? null)}
      {...props}
    />
  );
}

function CategoryFormFields({
  initialData,
  categories,
  onSubmit,
  onCancel,
  saving,
}) {
  const [form, setForm] = useState(() =>
    initialData
      ? {
          parent_id: initialData.parent_id ?? "",
          name: initialData.name ?? "",
          slug: initialData.slug ?? "",
          description: initialData.description ?? "",
          is_active: Boolean(initialData.is_active),
        }
      : empty,
  );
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
        parent_id: form.parent_id ? Number(form.parent_id) : null,
        name: form.name.trim(),
        slug: form.slug.trim() || makeSlug(form.name),
        description: form.description.trim() || null,
        is_active: form.is_active,
      });
    } catch (err) {
      const errors = err.response?.data?.errors;
      setError(
        errors
          ? Object.values(errors).flat().join(" ")
          : err.response?.data?.message || "Unable to save category.",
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
          Category name *
        </span>
        <input
          name="name"
          value={form.name}
          onChange={change}
          required
          maxLength={255}
          className={inputClass}
          placeholder="e.g. Smartphones"
        />
      </label>

      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-slate-700">
          Slug *
        </span>
        <input
          name="slug"
          value={form.slug}
          onChange={change}
          required
          maxLength={255}
          className={inputClass}
          placeholder="smartphones"
        />
        <span className="mt-1 block text-xs text-slate-500">
          Generated from the category name when left empty.
        </span>
      </label>

      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-slate-700">
          Parent category
        </span>
        <select
          name="parent_id"
          value={form.parent_id}
          onChange={change}
          className={inputClass}
        >
          <option value="">No parent category</option>
          {categories
            .filter((item) => String(item.id) !== String(initialData?.id))
            .map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
        </select>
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
          placeholder="Describe this category..."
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
        Active category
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
          <Save size={16} /> {saving ? "Saving..." : "Save category"}
        </button>
      </div>
    </form>
  );
}
