import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import inventoryService from "../inventoryService";
import StockLocationForm from "../components/StockLocationForm";

export default function StockLocationFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const editing = Boolean(id);

  const [stores, setStores] = useState([]);
  const [initialData, setInitialData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadFormData() {
      try {
        setLoading(true);
        setError("");

        const storeResult = await inventoryService.getStores();

        let location = null;

        if (editing) {
          location = await inventoryService.getStockLocation(id);
          location = location?.data ?? location;
        }

        if (active) {
          setStores(storeResult);
          setInitialData(location);
        }
      } catch (err) {
        console.error("Location form loading error:", err);

        if (active) {
          setError(
            err?.response?.data?.message || "Unable to load the location form.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadFormData();

    return () => {
      active = false;
    };
  }, [id, editing]);

  const handleSubmit = async (payload) => {
    try {
      setSaving(true);
      setError("");

      if (editing) {
        await inventoryService.updateStockLocation(id, payload);
      } else {
        await inventoryService.createStockLocation(payload);
      }

      navigate("/dashboard/locations");
    } catch (err) {
      console.error("Saving stock location error:", err);

      const message =
        err?.response?.data?.message || "Unable to save stock location.";

      setError(message);
      throw err;
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <Link
        to="/dashboard/locations"
        className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-quantum"
      >
        <ArrowLeft size={17} />
        Stock locations
      </Link>

      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-quantum">
          Inventory management
        </p>

        <h1 className="mt-1 text-2xl font-bold text-slate-900">
          {editing ? "Edit stock location" : "Create stock location"}
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          {editing
            ? "Update the information of this stock location."
            : "Add a new physical inventory location to a store."}
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-blue-100 bg-white p-10 text-center text-sm text-slate-500">
          Loading form...
        </div>
      ) : (
        <StockLocationForm
          stores={stores}
          initialData={initialData}
          onSubmit={handleSubmit}
          submitting={saving}
        />
      )}
    </div>
  );
}
