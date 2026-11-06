import { useCallback, useEffect, useState } from "react";
import { Plus, Pencil, Trash2, RefreshCw, FolderTree, X } from "lucide-react";
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../categoryService";
import CategoryForm from "../components/CategoryForm";

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      setCategories(await getCategories());
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load categories.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    getCategories()
      .then((result) => {
        if (!active) return;
        setCategories(result);
        setError("");
      })
      .catch((err) => {
        if (active) {
          setError(err.response?.data?.message || "Unable to load categories.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const save = async (payload) => {
    setSaving(true);
    try {
      if (editing) {
        await updateCategory(editing.id, payload);
      } else {
        await createCategory(payload);
      }
      setShowForm(false);
      setEditing(null);
      setLoading(true);
      await load();
    } finally {
      setSaving(false);
    }
  };

  const remove = async (item) => {
    if (!window.confirm(`Delete category "${item.name}"?`)) return;
    try {
      await deleteCategory(item.id);
      setCategories((old) => old.filter((category) => category.id !== item.id));
    } catch (err) {
      window.alert(err.response?.data?.message || "Unable to delete category.");
    }
  };

  const visible = categories.filter(
    (item) =>
      item.name?.toLowerCase().includes(search.toLowerCase()) ||
      item.slug?.toLowerCase().includes(search.toLowerCase()),
  );

  const openCreate = () => {
    setEditing(null);
    setShowForm(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setShowForm(true);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm text-slate-500">Catalog / Categories</p>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">Categories</h1>
          <p className="mt-1 text-sm text-slate-500">
            Organize products into meaningful categories.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={load}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold"
          >
            <RefreshCw size={16} /> Refresh
          </button>
          <button
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-xl bg-quantum px-4 py-3 text-sm font-semibold text-white"
          >
            <Plus size={17} /> Add category
          </button>
        </div>
      </header>

      <div className="grid gap-4 sm:grid-cols-3">
        <Metric label="Total categories" value={categories.length} />
        <Metric
          label="Active categories"
          value={categories.filter((x) => x.is_active).length}
        />
        <Metric label="Filtered results" value={visible.length} />
      </div>

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search category name or slug..."
        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-quantum sm:max-w-md"
      />

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
          <button onClick={load} className="ml-3 font-semibold underline">
            Retry
          </button>
        </div>
      )}

      {showForm && (
        <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="font-semibold text-slate-900">
              {editing ? "Edit category" : "Create category"}
            </h2>
            <button onClick={() => setShowForm(false)} aria-label="Close form">
              <X size={19} />
            </button>
          </div>
          <CategoryForm
            initialData={editing}
            categories={categories}
            onSubmit={save}
            onCancel={() => setShowForm(false)}
            saving={saving}
          />
        </div>
      )}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="font-semibold text-slate-900">Category directory</h2>
          <p className="mt-1 text-xs text-slate-500">
            Categories retrieved from your Laravel database.
          </p>
        </div>

        {loading ? (
          <p className="p-8 text-center text-sm text-slate-500">
            Loading categories...
          </p>
        ) : visible.length === 0 ? (
          <div className="p-12 text-center">
            <FolderTree size={32} className="mx-auto text-slate-300" />
            <p className="mt-3 font-semibold text-slate-700">
              No categories found
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-162.5 text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4">Category</th>
                  <th className="px-5 py-4">Slug</th>
                  <th className="px-5 py-4">Parent ID</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visible.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="px-5 py-4 font-semibold text-slate-800">
                      {item.name}
                    </td>
                    <td className="px-5 py-4 font-mono text-xs text-slate-500">
                      {item.slug}
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {item.parent_id ?? "—"}
                    </td>
                    <td className="px-5 py-4">
                      <Status active={item.is_active} />
                    </td>
                    <td className="px-5 py-4">
                      <Actions
                        onEdit={() => openEdit(item)}
                        onDelete={() => remove(item)}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

function Metric({ label, value }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-3 text-2xl font-bold text-slate-900">{value}</p>
    </div>
  );
}

function Status({ active }) {
  return (
    <span
      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${active ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}
    >
      {active ? "Active" : "Inactive"}
    </span>
  );
}

function Actions({ onEdit, onDelete }) {
  return (
    <div className="flex justify-end gap-1">
      <button
        onClick={onEdit}
        className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-quantum"
        aria-label="Edit"
      >
        <Pencil size={16} />
      </button>
      <button
        onClick={onDelete}
        className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"
        aria-label="Delete"
      >
        <Trash2 size={16} />
      </button>
    </div>
  );
}
