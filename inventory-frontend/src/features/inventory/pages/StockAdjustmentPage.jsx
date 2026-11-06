import { useCallback, useEffect, useState } from "react";
import { AlertCircle, ArrowDownCircle, ArrowUpCircle, Plus, Trash2 } from "lucide-react";

import inventoryService from "../inventoryService";
import { getProducts } from "../../products/productService";
import usePermission from "../../../hooks/usePermission";

function emptyItem() {
  return { product_variant_id: "", quantity: "" };
}

export default function StockAdjustmentPage() {
  const { can } = usePermission();

  const [locations, setLocations] = useState([]);
  const [variants, setVariants] = useState([]);
  const [locationId, setLocationId] = useState("");
  const [direction, setDirection] = useState("in");
  const [reason, setReason] = useState("");
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState([emptyItem()]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [locResult, products] = await Promise.all([
        inventoryService.getStockLocations(),
        getProducts(),
      ]);

      setLocations(locResult.data || []);

      const allVariants = [];
      for (const p of Array.isArray(products) ? products : []) {
        for (const v of p.variants || []) {
          allVariants.push({
            id: v.id,
            label: `${p.name} — ${v.variant_name || "Standard"} (${v.sku || "no SKU"})`,
          });
        }
      }
      setVariants(allVariants);
    } catch {
      setError("Unable to load locations or products.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const addRow = () => setItems((prev) => [...prev, emptyItem()]);
  const removeRow = (index) => setItems((prev) => prev.filter((_, i) => i !== index));
  const updateRow = (index, field, value) =>
    setItems((prev) => prev.map((row, i) => (i === index ? { ...row, [field]: value } : row)));

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!can("adjust inventory")) {
      setError("You do not have permission to adjust inventory.");
      return;
    }
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      await inventoryService.createAdjustment({
        stock_location_id: Number(locationId),
        direction,
        reason: reason.trim() || null,
        notes: notes.trim() || null,
        items: items.map((row) => ({
          product_variant_id: Number(row.product_variant_id),
          quantity: Number(row.quantity),
        })),
      });

      setSuccess("Stock adjustment posted successfully.");
      setItems([emptyItem()]);
      setReason("");
      setNotes("");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to post adjustment.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-quantum border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Header */}
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-quantum">
          Inventory Management
        </p>
        <h1 className="mt-1 text-2xl font-bold text-ink">Stock Adjustment</h1>
        <p className="mt-1 text-sm text-slate-500">
          Manually add or remove inventory quantities at a specific stock location.
        </p>
      </div>

      {success && (
        <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          {success}
        </div>
      )}

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6 rounded-2xl border border-blue-100 bg-white p-6 shadow-sm">

        {/* Direction selector */}
        <div className="grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setDirection("in")}
            className={`flex items-center gap-3 rounded-2xl border-2 p-4 text-left transition ${
              direction === "in"
                ? "border-green-400 bg-green-50"
                : "border-slate-200 hover:border-slate-300"
            }`}
          >
            <ArrowUpCircle size={24} className={direction === "in" ? "text-green-600" : "text-slate-400"} />
            <div>
              <p className={`font-semibold ${direction === "in" ? "text-green-700" : "text-ink"}`}>
                Adjustment In
              </p>
              <p className="text-xs text-slate-500">Add units to stock</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setDirection("out")}
            className={`flex items-center gap-3 rounded-2xl border-2 p-4 text-left transition ${
              direction === "out"
                ? "border-red-400 bg-red-50"
                : "border-slate-200 hover:border-slate-300"
            }`}
          >
            <ArrowDownCircle size={24} className={direction === "out" ? "text-red-600" : "text-slate-400"} />
            <div>
              <p className={`font-semibold ${direction === "out" ? "text-red-700" : "text-ink"}`}>
                Adjustment Out
              </p>
              <p className="text-xs text-slate-500">Remove units from stock</p>
            </div>
          </button>
        </div>

        {/* Location */}
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-medium text-ink">
            Stock Location <span className="text-red-500">*</span>
            <select
              required
              value={locationId}
              onChange={(e) => setLocationId(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-quantum focus:ring-2 focus:ring-quantum/20"
            >
              <option value="">Select location…</option>
              {locations.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.name} {loc.store?.name ? `· ${loc.store.name}` : ""}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-sm font-medium text-ink">
            Reason
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Damaged goods, count correction"
              className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-quantum"
            />
          </label>
        </div>

        <label className="block text-sm font-medium text-ink">
          Notes
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={2}
            placeholder="Optional notes about this adjustment"
            className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-quantum"
          />
        </label>

        {/* Items */}
        <div>
          <div className="mb-3 flex items-center justify-between">
            <p className="text-sm font-semibold text-ink">Items</p>
            <button
              type="button"
              onClick={addRow}
              className="inline-flex items-center gap-1.5 rounded-lg bg-quantum px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
            >
              <Plus size={14} /> Add item
            </button>
          </div>

          <div className="space-y-3">
            {items.map((row, index) => (
              <div key={index} className="grid grid-cols-[1fr_auto_auto] items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
                <select
                  required
                  value={row.product_variant_id}
                  onChange={(e) => updateRow(index, "product_variant_id", e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-quantum"
                >
                  <option value="">Select product variant…</option>
                  {variants.map((v) => (
                    <option key={v.id} value={v.id}>{v.label}</option>
                  ))}
                </select>

                <input
                  type="number"
                  required
                  min="0.001"
                  step="0.001"
                  placeholder="Qty"
                  value={row.quantity}
                  onChange={(e) => updateRow(index, "quantity", e.target.value)}
                  className="w-24 rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-quantum"
                />

                <button
                  type="button"
                  onClick={() => removeRow(index)}
                  disabled={items.length === 1}
                  className="rounded-lg p-2 text-red-500 hover:bg-red-50 disabled:opacity-30"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2 border-t border-slate-100">
          <button
            type="submit"
            disabled={saving}
            className={`rounded-xl px-6 py-3 text-sm font-semibold text-white transition disabled:opacity-60 ${
              direction === "out" ? "bg-red-600 hover:bg-red-700" : "bg-quantum hover:bg-blue-700"
            }`}
          >
            {saving ? "Posting…" : `Post Adjustment ${direction === "in" ? "(+)" : "(-)"}`}
          </button>
        </div>
      </form>
    </div>
  );
}
