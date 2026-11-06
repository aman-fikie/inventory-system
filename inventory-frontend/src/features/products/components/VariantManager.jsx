import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, X, Save } from "lucide-react";
import {
  getVariants,
  createVariant,
  updateVariant,
  deleteVariant,
} from "../productService";

const emptyVariant = {
  sku: "",
  barcode: "",
  variant_name: "",
  color: "",
  storage: "",
  cost_price: "",
  selling_price: "",
  wholesale_price: "",
  minimum_selling_price: "",
  weight: "",
  is_active: true,
};

const inputClass =
  "w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-quantum focus:ring-4 focus:ring-blue-100";

export default function VariantManager({ productId }) {
  const [variants, setVariants] = useState([]);
  const [form, setForm] = useState(emptyVariant);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    getVariants(productId)
      .then((result) => {
        if (active) setVariants(result);
      })
      .catch((err) => {
        if (active) {
          setError(err.response?.data?.message || "Unable to load variants.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [productId]);

  const load = async () => {
    setLoading(true);
    try {
      const result = await getVariants(productId);
      setVariants(result);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load variants.");
    } finally {
      setLoading(false);
    }
  };

  const change = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((old) => ({
      ...old,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyVariant);
    setError("");
    setShowForm(true);
  };

  const openEdit = (variant) => {
    const attributes = variant.attributes || {};
    setEditingId(variant.id);
    setForm({
      sku: variant.sku ?? "",
      barcode: variant.barcode ?? "",
      variant_name: variant.variant_name ?? "",
      color: attributes.color ?? "",
      storage: attributes.storage ?? "",
      cost_price: variant.cost_price ?? "",
      selling_price: variant.selling_price ?? "",
      wholesale_price: variant.wholesale_price ?? "",
      minimum_selling_price: variant.minimum_selling_price ?? "",
      weight: variant.weight ?? "",
      is_active: Boolean(variant.is_active),
    });
    setError("");
    setShowForm(true);
  };

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setSaving(true);

    const attributes = {};
    if (form.color.trim()) attributes.color = form.color.trim();
    if (form.storage.trim()) attributes.storage = form.storage.trim();

    const payload = {
      product_id: Number(productId),
      sku: form.sku.trim(),
      barcode: form.barcode.trim() || null,
      variant_name: form.variant_name.trim(),
      attributes,
      cost_price: Number(form.cost_price),
      selling_price: Number(form.selling_price),
      wholesale_price:
        form.wholesale_price === "" ? null : Number(form.wholesale_price),
      minimum_selling_price:
        form.minimum_selling_price === ""
          ? null
          : Number(form.minimum_selling_price),
      weight: form.weight === "" ? null : Number(form.weight),
      is_active: form.is_active,
    };

    try {
      if (editingId) {
        await updateVariant(editingId, payload);
      } else {
        await createVariant(payload);
      }

      setShowForm(false);
      setForm(emptyVariant);
      setEditingId(null);
      setLoading(true);
      await load();
    } catch (err) {
      const errors = err.response?.data?.errors;
      setError(
        errors
          ? Object.values(errors).flat().join(" ")
          : err.response?.data?.message || "Unable to save variant.",
      );
    } finally {
      setSaving(false);
    }
  };

  const remove = async (variant) => {
    if (!window.confirm(`Delete variant "${variant.variant_name}"?`)) return;

    try {
      await deleteVariant(variant.id);
      setVariants((old) => old.filter((item) => item.id !== variant.id));
    } catch (err) {
      window.alert(err.response?.data?.message || "Unable to delete variant.");
    }
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-semibold text-slate-900">Product variants</h3>
          <p className="mt-1 text-sm text-slate-500">
            Manage SKUs, barcodes, attributes, and prices.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-quantum px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <Plus size={16} /> Add variant
        </button>
      </div>

      {error && (
        <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={submit}
          className="mt-5 space-y-4 rounded-xl border border-blue-100 bg-blue-50/50 p-4"
        >
          <div className="flex items-center justify-between">
            <h4 className="font-semibold text-slate-800">
              {editingId ? "Edit variant" : "Create variant"}
            </h4>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg p-2 text-slate-500 hover:bg-white"
              aria-label="Close variant form"
            >
              <X size={18} />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              ["variant_name", "Variant name", "e.g. Black 128GB", true],
              ["sku", "SKU", "e.g. SAM-S24-BLK-128", true],
              ["barcode", "Barcode", "Barcode number", false],
              ["color", "Color attribute", "e.g. Black", false],
              ["storage", "Storage attribute", "e.g. 128GB", false],
              ["cost_price", "Cost price", "0.00", true],
              ["selling_price", "Selling price", "0.00", true],
              ["wholesale_price", "Wholesale price", "Optional", false],
              [
                "minimum_selling_price",
                "Minimum selling price",
                "Optional",
                false,
              ],
              ["weight", "Weight", "Optional", false],
            ].map(([name, label, placeholder, required]) => (
              <label key={name}>
                <span className="mb-1.5 block text-xs font-medium text-slate-600">
                  {label}
                  {required ? " *" : ""}
                </span>
                <input
                  name={name}
                  value={form[name]}
                  onChange={change}
                  required={required}
                  min={
                    name.includes("price") || name === "weight"
                      ? "0"
                      : undefined
                  }
                  step={
                    name.includes("price") || name === "weight"
                      ? "0.01"
                      : undefined
                  }
                  placeholder={placeholder}
                  className={inputClass}
                />
              </label>
            ))}
          </div>

          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              name="is_active"
              checked={form.is_active}
              onChange={change}
              className="accent-quantum"
            />
            Active variant
          </label>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-quantum px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
            >
              <Save size={16} />
              {saving ? "Saving..." : "Save variant"}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="py-8 text-center text-sm text-slate-500">
          Loading variants...
        </p>
      ) : variants.length === 0 ? (
        <p className="mt-5 rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-500">
          No variants have been added to this product.
        </p>
      ) : (
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-187.5 text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Variant</th>
                <th className="px-4 py-3">SKU</th>
                <th className="px-4 py-3">Cost</th>
                <th className="px-4 py-3">Selling</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {variants.map((variant) => (
                <tr key={variant.id}>
                  <td className="px-4 py-3 font-medium text-slate-800">
                    {variant.variant_name}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs">{variant.sku}</td>
                  <td className="px-4 py-3">{variant.cost_price}</td>
                  <td className="px-4 py-3">{variant.selling_price}</td>
                  <td className="px-4 py-3">
                    {variant.is_active ? "Active" : "Inactive"}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(variant)}
                        className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-quantum"
                        aria-label="Edit variant"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => remove(variant)}
                        className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"
                        aria-label="Delete variant"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
