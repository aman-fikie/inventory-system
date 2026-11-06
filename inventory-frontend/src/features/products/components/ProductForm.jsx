import { useState } from "react";
import { Save, X } from "lucide-react";
import ProductImagePicker from "./ProductImagePicker";

const defaults = {
  category_id: "",
  brand_id: "",
  base_unit_id: "",
  product_code: "",
  name: "",
  slug: "",
  description: "",
  status: "draft",
  track_inventory: true,
  is_sellable: true,
};

const getForm = (initialData) =>
  initialData
    ? {
        category_id: initialData.category_id ?? "",
        brand_id: initialData.brand_id ?? "",
        base_unit_id: initialData.base_unit_id ?? "",
        product_code: initialData.product_code ?? "",
        name: initialData.name ?? "",
        slug: initialData.slug ?? "",
        description: initialData.description ?? "",
        status: initialData.status ?? "draft",
        track_inventory: Boolean(initialData.track_inventory),
        is_sellable: Boolean(initialData.is_sellable),
      }
    : defaults;

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm outline-none transition focus:border-quantum focus:ring-4 focus:ring-blue-100";

const labelClass = "mb-2 block text-sm font-medium text-slate-700";

export default function ProductForm({
  initialData,
  categories,
  brands,
  units,
  onSubmit,
  submitting,
}) {
  const [form, setForm] = useState(() => getForm(initialData));
  const [previousInitialData, setPreviousInitialData] = useState(initialData);
  const [image, setImage] = useState(null);
  const [error, setError] = useState("");

  if (previousInitialData !== initialData) {
    setPreviousInitialData(initialData);
    setForm(getForm(initialData));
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

    const payload = {
      category_id: form.category_id ? Number(form.category_id) : null,
      brand_id: form.brand_id ? Number(form.brand_id) : null,
      base_unit_id: Number(form.base_unit_id),
      product_code: form.product_code.trim(),
      name: form.name.trim(),
      slug: form.slug.trim() || null,
      description: form.description.trim() || null,
      status: form.status,
      track_inventory: form.track_inventory,
      is_sellable: form.is_sellable,
    };

    try {
      await onSubmit(payload, image);
    } catch (err) {
      const errors = err.response?.data?.errors;
      setError(
        errors
          ? Object.values(errors).flat().join(" ")
          : err.response?.data?.message || "Unable to save product.",
      );
    }
  };

  return (
    <form onSubmit={submit} className="space-y-6">
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="font-semibold text-slate-900">
              Product information
            </h2>
            <p className="mb-5 mt-1 text-sm text-slate-500">
              Define the product identity and catalog classification.
            </p>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Product name *</label>
                <input
                  name="name"
                  value={form.name}
                  onChange={change}
                  required
                  maxLength={180}
                  placeholder="e.g. Samsung Galaxy S24"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Product code *</label>
                <input
                  name="product_code"
                  value={form.product_code}
                  onChange={change}
                  required
                  maxLength={50}
                  placeholder="e.g. SAM-S24-001"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Category</label>
                <select
                  name="category_id"
                  value={form.category_id}
                  onChange={change}
                  className={inputClass}
                >
                  <option value="">No category</option>
                  {categories.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClass}>Brand</label>
                <select
                  name="brand_id"
                  value={form.brand_id}
                  onChange={change}
                  className={inputClass}
                >
                  <option value="">No brand</option>
                  {brands.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClass}>Base unit *</label>
                <select
                  name="base_unit_id"
                  value={form.base_unit_id}
                  onChange={change}
                  required
                  className={inputClass}
                >
                  <option value="">Select base unit</option>
                  {units.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name} ({item.code})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClass}>Status</label>
                <select
                  name="status"
                  value={form.status}
                  onChange={change}
                  className={inputClass}
                >
                  <option value="draft">Draft</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="archived">Archived</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className={labelClass}>Slug</label>
                <input
                  name="slug"
                  value={form.slug}
                  onChange={change}
                  maxLength={200}
                  placeholder="Leave blank to generate automatically"
                  className={inputClass}
                />
                <p className="mt-1 text-xs text-slate-500">
                  Laravel generates the slug from the product name when empty.
                </p>
              </div>

              <div className="sm:col-span-2">
                <label className={labelClass}>Description</label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={change}
                  rows={4}
                  placeholder="Describe the product..."
                  className={inputClass}
                />
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="mb-4 font-semibold text-slate-900">
              Product settings
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="flex gap-3 rounded-xl border border-slate-200 p-4">
                <input
                  type="checkbox"
                  name="track_inventory"
                  checked={form.track_inventory}
                  onChange={change}
                  className="mt-1 accent-quantum"
                />
                <span>
                  <span className="block text-sm font-medium text-slate-800">
                    Track inventory
                  </span>
                  <span className="mt-1 block text-xs text-slate-500">
                    Track stock for this product.
                  </span>
                </span>
              </label>

              <label className="flex gap-3 rounded-xl border border-slate-200 p-4">
                <input
                  type="checkbox"
                  name="is_sellable"
                  checked={form.is_sellable}
                  onChange={change}
                  className="mt-1 accent-quantum"
                />
                <span>
                  <span className="block text-sm font-medium text-slate-800">
                    Sellable product
                  </span>
                  <span className="mt-1 block text-xs text-slate-500">
                    Allow this product to be sold.
                  </span>
                </span>
              </label>
            </div>
          </section>
        </div>

        <aside className="space-y-5">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="mb-1 font-semibold text-slate-900">Product image</h2>
            <p className="mb-4 text-xs text-slate-500">
              Local preview only. Persistent upload requires the image API.
            </p>
            <ProductImagePicker onChange={setImage} />
          </section>

          <section className="rounded-2xl border border-blue-100 bg-blue-50 p-5">
            <h3 className="font-semibold text-slate-900">Remember</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>• Product code must be unique.</li>
              <li>• Product name is required.</li>
              <li>• Base unit must exist.</li>
              <li>• Prices belong to product variants.</li>
            </ul>
          </section>
        </aside>
      </div>

      <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-200 pt-5 sm:flex-row">
        <button
          type="button"
          onClick={() => window.history.back()}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          <X size={17} /> Cancel
        </button>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-quantum px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
        >
          <Save size={17} />
          {submitting ? "Saving..." : "Save product"}
        </button>
      </div>
    </form>
  );
}
