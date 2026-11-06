import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  RefreshCw,
  Package,
  Boxes,
  MapPin,
  AlertCircle,
} from "lucide-react";

import inventoryService from "../inventoryService";
import StockBalanceTable from "../components/StockBalanceTable";

export default function StockBalancesPage() {
  const [balances, setBalances] = useState([]);
  const [locations, setLocations] = useState([]);
  const [search, setSearch] = useState("");
  const [locationId, setLocationId] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadBalances = useCallback(async (initialLoad = false) => {
    try {
      if (!initialLoad) {
        setLoading(true);
        setError("");
      }

      const [balanceResult, locationResult] = await Promise.all([
        inventoryService.getStockBalances(),
        inventoryService.getStockLocations(),
      ]);

      setBalances(balanceResult.data);
      setLocations(locationResult.data);
    } catch (err) {
      console.error("Stock balances loading error:", err);

      setError(
        err?.response?.data?.message ||
          "Unable to load stock balances. Check the stock-balance API endpoint.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    const loadInitialBalances = async () => {
      try {
        const [balanceResult, locationResult] = await Promise.all([
          inventoryService.getStockBalances(),
          inventoryService.getStockLocations(),
        ]);

        if (cancelled) return;

        setBalances(balanceResult.data);
        setLocations(locationResult.data);
      } catch (err) {
        if (cancelled) return;

        console.error("Stock balances loading error:", err);
        setError(
          err?.response?.data?.message ||
            "Unable to load stock balances. Check the stock-balance API endpoint.",
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void loadInitialBalances();

    return () => {
      cancelled = true;
    };
  }, []);

  const filteredBalances = useMemo(() => {
    return balances.filter((balance) => {
      const variant = balance.product_variant;
      const productName =
        variant?.product?.name || balance.product?.name || variant?.name || "";

      const sku = variant?.sku || variant?.product?.sku || balance.sku || "";

      const locationName =
        balance.stock_location?.name || balance.location?.name || "";

      const keyword = search.trim().toLowerCase();

      const matchesSearch =
        productName.toLowerCase().includes(keyword) ||
        sku.toLowerCase().includes(keyword) ||
        locationName.toLowerCase().includes(keyword);

      const currentLocationId =
        balance.stock_location_id ??
        balance.stock_location?.id ??
        balance.location?.id;

      const matchesLocation =
        locationId === "all" ||
        String(currentLocationId) === String(locationId);

      return matchesSearch && matchesLocation;
    });
  }, [balances, search, locationId]);

  const totalQuantity = filteredBalances.reduce(
    (total, balance) => total + Number(balance.quantity_on_hand || 0),
    0,
  );

  const zeroStockCount = filteredBalances.filter(
    (balance) => Number(balance.quantity_on_hand || 0) <= 0,
  ).length;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-quantum">
          Inventory management
        </p>

        <h1 className="mt-1 text-2xl font-bold text-slate-900">
          Stock Balances
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Monitor product quantities across your stores and stock locations.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
          <div className="flex justify-between">
            <p className="text-sm text-slate-500">Balance records</p>
            <Package size={22} className="text-quantum" />
          </div>

          <p className="mt-3 text-3xl font-bold text-slate-900">
            {filteredBalances.length}
          </p>
        </div>

        <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
          <div className="flex justify-between">
            <p className="text-sm text-slate-500">Total units on hand</p>
            <Boxes size={22} className="text-green-600" />
          </div>

          <p className="mt-3 text-3xl font-bold text-slate-900">
            {totalQuantity.toLocaleString()}
          </p>
        </div>

        <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
          <div className="flex justify-between">
            <p className="text-sm text-slate-500">Zero-stock records</p>
            <MapPin size={22} className="text-red-500" />
          </div>

          <p className="mt-3 text-3xl font-bold text-slate-900">
            {zeroStockCount}
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-blue-100 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 md:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search product, SKU, or location..."
              className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 text-sm outline-none focus:border-quantum focus:ring-4 focus:ring-blue-50"
            />
          </div>

          <select
            value={locationId}
            onChange={(event) => setLocationId(event.target.value)}
            className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-quantum"
          >
            <option value="all">All locations</option>

            {locations.map((location) => (
              <option key={location.id} value={location.id}>
                {location.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={loadBalances}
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
          <h2 className="font-bold text-slate-900">Inventory overview</h2>

          <p className="mt-1 text-xs text-slate-500">
            {filteredBalances.length} stock balance record(s)
          </p>
        </div>

        {error ? (
          <div className="m-5 flex gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} className="shrink-0" />
            {error}
          </div>
        ) : loading ? (
          <div className="py-16 text-center text-sm text-slate-500">
            Loading stock balances...
          </div>
        ) : (
          <StockBalanceTable balances={filteredBalances} />
        )}
      </div>
    </div>
  );
}
