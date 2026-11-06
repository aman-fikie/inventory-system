import { useCallback, useEffect, useState } from "react";
import { AlertCircle, ArrowRight, Plus, Trash2 } from "lucide-react";

import inventoryService from "../inventoryService";
import { getProducts } from "../../products/productService";
import usePermission from "../../../hooks/usePermission";

function emptyItem() {
  return { product_variant_id: "", quantity: "" };
}

export default function StockTransferPage() {
  const { can } = usePermission();

  const [locations, setLocations] = useState([]);
  const [variants, setVariants] = useState([]);
  const [fromLocationId, setFromLocationId] = useState("");
  const [toLocationId, setToLocationId] = useState("");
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
    if (!can("transfer inventory")) {
      setError("You do not have permission to transfer inventory.");
      return;
    }
    if (fromLocationId === toLocationId) {
      setError("Source and destination locations must be different.");
      return;
    }
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      await inventoryService.createTransfer({
        from_stock_location_id: Number(fromLocationId),
        to_stock_location_id: Number(toLocationId),
        notes: notes.trim() || null,
        items: items.map((row) => ({
          product_variant_id: Number(row.product_variant_id),
          quantity: Number(row.quantity),
        })),
      });

      setSuccess("Stock transfer posted successfully.");
      setItems([emptyItem()]);
      setNotes("");
      setFromLocationId("");
      setToLocationId("");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to post transfer.");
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
        <h1 className="mt-1 text-2xl font-bold text-ink">Stock Transfer</h1>
        <p className="mt-1 text-sm text-slate-500">
          Move inventory between stock locations within your stores.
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

        {/* From / To location */}
        <div className="grid items-end gap-3 sm:grid-cols-[1fr_auto_1fr]">
          <label className="block text-sm font-medium text-ink">
            From Location <span className="text-red-500">*</span>
            <select
              required
              value={fromLocationId}
              onChange={(e) => setFromLocationId(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-quantum focus:ring-2 focus:ring-quantum/20"
            >
              <option value="">Select source…</option>
              {locations.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.name}{loc.store?.name ? ` · ${loc.store.name}` : ""}
                </option>
              ))}
            </select>
          </label>

          <div className="flex justify-center pb-3">
            <ArrowRight size={22} className="text-quantum" />
          </div>

          <label className="block text-sm font-medium text-ink">
            To Location <span className="text-red-500">*</span>
            <select
              required
              value={toLocationId}
              onChange={(e) => setToLocationId(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-quantum focus:ring-2 focus:ring-quantum/20"
            >
              <option value="">Select destination…</option>
              {locations.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.name}{loc.store?.name ? ` · ${loc.store.name}` : ""}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="block text-sm font-medium text-ink">
          Transfer Notes
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={2}
            placeholder="Optional reason or notes for this transfer"
            className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-quantum"
          />
        </label>

        {/* Items */}
        <div>
          <div className="mb-3 flex items-center justify-between">
            <p className="text-sm font-semibold text-ink">Items to Transfer</p>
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

        <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-quantum px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {saving ? "Posting…" : "Post Transfer"}
          </button>
        </div>
      </form>
    </div>
  );
}
