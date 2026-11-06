import { useEffect, useState } from "react";
import { Save } from "lucide-react";

import purchaseService from "../purchaseService";
import PurchaseOrderItems from "./PurchaseOrderItems";
import PurchaseOrderSummary from "./PurchaseOrderSummary";

const inputClass =
  "mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none transition focus:border-quantum focus:ring-4 focus:ring-blue-100";

// Handles API responses that contain either an array directly
// or an array inside a data property.
const normalizeList = (result) => {
  if (Array.isArray(result)) {
    return result;
  }

  if (Array.isArray(result?.data)) {
    return result.data;
  }

  return [];
};

export default function PurchaseOrderForm({
  initialData,
  onSubmit,
  submitting = false,
  submitLabel = "Save purchase order",
}) {
  // Reference data
  const [suppliers, setSuppliers] = useState([]);
  const [stores, setStores] = useState([]);
  const [variants, setVariants] = useState([]);

  // Loading and error states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Purchase order form data
  const [form, setForm] = useState({
    po_number: initialData?.po_number || "",

    supplier_id: initialData?.supplier_id ?? initialData?.supplier?.id ?? "",

    store_id: initialData?.store_id ?? initialData?.store?.id ?? "",

    order_date:
      initialData?.order_date?.slice(0, 10) ||
      new Date().toISOString().slice(0, 10),

    expected_delivery_date:
      initialData?.expected_delivery_date?.slice(0, 10) || "",

    notes: initialData?.notes || "",

    items: initialData?.items?.map((item) => ({
      product_variant_id:
        item.product_variant_id ?? item.productVariant?.id ?? "",

      quantity_ordered: item.quantity_ordered ?? 1,

      unit_cost: item.unit_cost ?? 0,
    })) || [
      {
        product_variant_id: "",
        quantity_ordered: 1,
        unit_cost: 0,
      },
    ],
  });

  // Load suppliers, stores and product variants.
  useEffect(() => {
    let isMounted = true;

    const loadFormData = async () => {
      setLoading(true);
      setError("");

      const results = await Promise.allSettled([
        purchaseService.getSuppliers(),
        purchaseService.getStores(),
        purchaseService.getProductVariants(),
      ]);

      if (!isMounted) return;

      const errors = [];

      // Suppliers
      if (results[0].status === "fulfilled") {
        const supplierList = normalizeList(results[0].value);

        setSuppliers(supplierList);

        console.log("Loaded suppliers:", supplierList);
      } else {
        console.error(
          "Supplier loading failed:",
          results[0].reason?.response?.data || results[0].reason,
        );

        errors.push(
          results[0].reason?.response?.data?.message ||
            "Unable to load suppliers.",
        );
      }

      // Stores
      if (results[1].status === "fulfilled") {
        const storeList = normalizeList(results[1].value);

        setStores(storeList);

        console.log("Loaded stores:", storeList);
      } else {
        console.error(
          "Store loading failed:",
          results[1].reason?.response?.data || results[1].reason,
        );

        errors.push(
          results[1].reason?.response?.data?.message ||
            "Unable to load stores.",
        );
      }

      // Product variants
      if (results[2].status === "fulfilled") {
        const variantList = normalizeList(results[2].value);

        setVariants(variantList);

        console.log("Loaded product variants:", variantList);
      } else {
        console.error(
          "Product variant loading failed:",
          results[2].reason?.response?.data || results[2].reason,
        );

        errors.push(
          results[2].reason?.response?.data?.message ||
            "Unable to load product variants.",
        );
      }

      if (errors.length > 0) {
        setError(errors.join(" "));
      }

      setLoading(false);
    };

    loadFormData();

    return () => {
      isMounted = false;
    };
  }, []);

  // Update a single form field.
  const set = (key, value) => {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  // Validate and submit the purchase order.
  const submit = (event) => {
    event.preventDefault();
    setError("");

    if (!form.po_number.trim()) {
      setError("Please enter a purchase order number.");
      return;
    }

    if (!form.supplier_id) {
      setError("Please select a supplier.");
      return;
    }

    if (!form.store_id) {
      setError("Please select a store.");
      return;
    }

    if (!form.order_date) {
      setError("Please select the order date.");
      return;
    }

    if (
      form.expected_delivery_date &&
      form.expected_delivery_date < form.order_date
    ) {
      setError("Expected delivery date cannot be earlier than the order date.");
      return;
    }

    if (!form.items.length) {
      setError("Add at least one purchase order item.");
      return;
    }

    // Validate every item before sending it to the API.
    for (let index = 0; index < form.items.length; index++) {
      const item = form.items[index];

      if (!item.product_variant_id) {
        setError(`Please select a product variant for item ${index + 1}.`);
        return;
      }

      if (
        !Number.isFinite(Number(item.quantity_ordered)) ||
        Number(item.quantity_ordered) <= 0
      ) {
        setError(`Item ${index + 1} must have a quantity greater than zero.`);
        return;
      }

      if (
        !Number.isFinite(Number(item.unit_cost)) ||
        Number(item.unit_cost) < 0
      ) {
        setError(`Item ${index + 1} must have a valid unit cost.`);
        return;
      }
    }

    const payload = {
      po_number: form.po_number.trim(),

      supplier_id: Number(form.supplier_id),

      store_id: Number(form.store_id),

      order_date: form.order_date,

      expected_delivery_date: form.expected_delivery_date || null,

      notes: form.notes.trim() || null,

      items: form.items.map((item) => ({
        product_variant_id: Number(item.product_variant_id),

        quantity_ordered: Number(item.quantity_ordered),

        unit_cost: Number(item.unit_cost),
      })),
    };

    onSubmit(payload);
  };

  // Loading state
  if (loading) {
    return (
      <div className="rounded-2xl bg-white p-8 text-sm text-slate-500">
        Loading purchase order form data...
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      {/* Error message */}
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700"
        >
          {error}
        </div>
      )}

      {/* Purchase order information */}
      <section className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:grid-cols-2">
        {/* Purchase order number */}
        <label className="text-sm font-semibold text-slate-700">
          PO Number
          <input
            type="text"
            required
            value={form.po_number}
            onChange={(event) => set("po_number", event.target.value)}
            placeholder="Example: PO-2026-001"
            className={inputClass}
          />
        </label>

        {/* Supplier */}
        <label className="text-sm font-semibold text-slate-700">
          Supplier
          <select
            required
            value={form.supplier_id}
            onChange={(event) => set("supplier_id", event.target.value)}
            className={inputClass}
          >
            <option value="">Select supplier</option>

            {suppliers.map((supplier) => (
              <option key={supplier.id} value={supplier.id}>
                {supplier.name}
              </option>
            ))}
          </select>
          {suppliers.length === 0 && (
            <span className="mt-1 block text-xs font-normal text-amber-600">
              No suppliers are available.
            </span>
          )}
        </label>

        {/* Store */}
        <label className="text-sm font-semibold text-slate-700">
          Store
          <select
            required
            value={form.store_id}
            onChange={(event) => set("store_id", event.target.value)}
            className={inputClass}
          >
            <option value="">Select store</option>

            {stores.map((store) => (
              <option key={store.id} value={store.id}>
                {store.name}
              </option>
            ))}
          </select>
          {stores.length === 0 && (
            <span className="mt-1 block text-xs font-normal text-amber-600">
              No stores are available.
            </span>
          )}
        </label>

        {/* Order date */}
        <label className="text-sm font-semibold text-slate-700">
          Order date
          <input
            required
            type="date"
            value={form.order_date}
            onChange={(event) => set("order_date", event.target.value)}
            className={inputClass}
          />
        </label>

        {/* Expected delivery date */}
        <label className="text-sm font-semibold text-slate-700">
          Expected delivery
          <input
            type="date"
            min={form.order_date}
            value={form.expected_delivery_date}
            onChange={(event) =>
              set("expected_delivery_date", event.target.value)
            }
            className={inputClass}
          />
        </label>

        {/* Notes */}
        <label className="text-sm font-semibold text-slate-700 md:col-span-2">
          Notes
          <textarea
            rows="3"
            value={form.notes}
            onChange={(event) => set("notes", event.target.value)}
            placeholder="Additional purchase order information..."
            className={inputClass}
          />
        </label>
      </section>

      {/* Purchase order items */}
      <PurchaseOrderItems
        items={form.items}
        variants={variants}
        onChange={(items) => set("items", items)}
      />

      {/* Purchase order summary */}
      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        <div className="rounded-2xl border border-blue-100 bg-blue-50/60 p-4 text-sm text-slate-600">
          The API calculates and stores the official purchase-order totals. The
          figures here are estimates for review.
        </div>

        <PurchaseOrderSummary items={form.items} />
      </div>

      {/* Submit */}
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={
            submitting ||
            !form.items.length ||
            suppliers.length === 0 ||
            stores.length === 0 ||
            variants.length === 0
          }
          className="inline-flex items-center gap-2 rounded-xl bg-quantum px-5 py-3 font-semibold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Save size={17} />

          {submitting ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
}
