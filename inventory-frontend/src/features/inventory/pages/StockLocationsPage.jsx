import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Plus,
  Search,
  RefreshCw,
  MapPin,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import inventoryService from "../inventoryService";
import StockLocationTable from "../components/StockLocationTable";

export default function StockLocationsPage() {
  const [locations, setLocations] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadLocations = useCallback(async () => {
    try {
      const result = await inventoryService.getStockLocations();
      setLocations(result.data);
      setError("");
    } catch (err) {
      console.error("Stock locations error:", err);

      setError(
        err?.response?.data?.message || "Unable to load stock locations.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    inventoryService
      .getStockLocations()
      .then((result) => {
        if (!cancelled) {
          setLocations(result.data);
          setError("");
        }
      })
      .catch((err) => {
        console.error("Stock locations error:", err);

        if (!cancelled) {
          setError(
            err?.response?.data?.message || "Unable to load stock locations.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const filteredLocations = useMemo(() => {
    return locations.filter((location) => {
      const keyword = search.toLowerCase();

      const matchesSearch =
        String(location.name || "")
          .toLowerCase()
          .includes(keyword) ||
        String(location.code || "")
          .toLowerCase()
          .includes(keyword) ||
        String(location.store?.name || "")
          .toLowerCase()
          .includes(keyword);

      const matchesStatus =
        status === "all" ||
        (status === "active" && Boolean(location.is_active)) ||
        (status === "inactive" && !location.is_active);

      return matchesSearch && matchesStatus;
    });
  }, [locations, search, status]);

  const activeCount = locations.filter((location) =>
    Boolean(location.is_active),
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-quantum">
            Inventory management
          </p>

          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            Stock Locations
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Organize and manage your store inventory locations.
          </p>
        </div>

        <Link
          to="/dashboard/locations/create"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-quantum px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <Plus size={18} />
          Add location
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Total locations</p>
            <MapPin className="text-quantum" size={22} />
          </div>

          <p className="mt-3 text-3xl font-bold text-slate-900">
            {locations.length}
          </p>
        </div>

        <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Active locations</p>
            <CheckCircle2 className="text-green-600" size={22} />
          </div>

          <p className="mt-3 text-3xl font-bold text-slate-900">
            {activeCount}
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-blue-100 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search location, code, or store..."
              className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 text-sm outline-none focus:border-quantum focus:ring-4 focus:ring-blue-50"
            />
          </div>

          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-quantum"
          >
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>

          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setError("");
              loadLocations();
            }}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="font-bold text-slate-900">Location directory</h2>
          <p className="mt-1 text-xs text-slate-500">
            {filteredLocations.length} location(s)
          </p>
        </div>

        {error ? (
          <div className="m-5 flex gap-3 rounded-xl bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} />
            {error}
          </div>
        ) : loading ? (
          <div className="py-16 text-center text-sm text-slate-500">
            Loading stock locations...
          </div>
        ) : (
          <StockLocationTable locations={filteredLocations} />
        )}
      </div>
    </div>
  );
}
