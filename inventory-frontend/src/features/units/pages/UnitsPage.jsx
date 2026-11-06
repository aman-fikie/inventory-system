import { useCallback, useEffect, useState } from "react";
import { Plus, Pencil, Trash2, RefreshCw, Ruler, X } from "lucide-react";
import { getUnits, createUnit, updateUnit, deleteUnit } from "../unitService";
import UnitForm from "../components/UnitForm";

export default function UnitsPage() {
  const [units, setUnits] = useState([]);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      setUnits(await getUnits());
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load units.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    getUnits()
      .then((data) => {
        if (active) setUnits(data);
      })
      .catch((err) => {
        if (active) {
          setError(err.response?.data?.message || "Unable to load units.");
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
        await updateUnit(editing.id, payload);
      } else {
        await createUnit(payload);
      }

      setShowForm(false);
      setEditing(null);
      await load();
    } finally {
      setSaving(false);
    }
  };

  const remove = async (unit) => {
    if (!window.confirm(`Delete unit "${unit.name}"?`)) return;

    try {
      await deleteUnit(unit.id);
      setUnits((old) => old.filter((item) => item.id !== unit.id));
    } catch (err) {
      window.alert(err.response?.data?.message || "Unable to delete unit.");
    }
  };

  const visible = units.filter(
    (item) =>
      item.name?.toLowerCase().includes(search.toLowerCase()) ||
      item.code?.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm text-slate-500">Catalog / Units</p>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">Units</h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage the measurement units used by your products.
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
            onClick={() => {
              setEditing(null);
              setShowForm(true);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-quantum px-4 py-3 text-sm font-semibold text-white"
          >
            <Plus size={17} /> Add unit
          </button>
        </div>
      </header>

      <div className="grid gap-4 sm:grid-cols-3">
        <Metric label="Total units" value={units.length} />
        <Metric
          label="Active units"
          value={units.filter((x) => x.is_active).length}
        />
        <Metric label="Filtered results" value={visible.length} />
      </div>

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search unit name or code..."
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
        <section className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="font-semibold text-slate-900">
              {editing ? "Edit unit" : "Create unit"}
            </h2>
            <button onClick={() => setShowForm(false)} aria-label="Close form">
              <X size={19} />
            </button>
          </div>

          <UnitForm
            initialData={editing}
            onSubmit={save}
            onCancel={() => setShowForm(false)}
            saving={saving}
          />
        </section>
      )}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="font-semibold text-slate-900">Unit directory</h2>
          <p className="mt-1 text-xs text-slate-500">
            Measurement units retrieved from your Laravel database.
          </p>
        </div>

        {loading ? (
          <p className="p-8 text-center text-sm text-slate-500">
            Loading units...
          </p>
        ) : visible.length === 0 ? (
          <div className="p-12 text-center">
            <Ruler size={32} className="mx-auto text-slate-300" />
            <p className="mt-3 font-semibold text-slate-700">No units found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-137.5 text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4">Unit name</th>
                  <th className="px-5 py-4">Unit code</th>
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
                      {item.code}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${item.is_active ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}
                      >
                        {item.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-1">
                        <button
                          onClick={() => {
                            setEditing(item);
                            setShowForm(true);
                          }}
                          className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-quantum"
                          aria-label="Edit unit"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          onClick={() => remove(item)}
                          className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"
                          aria-label="Delete unit"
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
