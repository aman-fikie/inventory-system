import { useCallback, useEffect, useState } from "react";
import { Save, RefreshCw } from "lucide-react";

import purchaseService from "../purchaseService";
import GoodsReceiptItems from "./GoodsReceiptItems";

const inputClass =
  "mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none transition focus:border-quantum focus:ring-4 focus:ring-blue-100";

const getErrorMessage = (error, fallback) => {
  return error?.response?.data?.message || error?.message || fallback;
};

const getReceivableItems = (result) => {
  if (Array.isArray(result)) {
    return result;
  }

  if (Array.isArray(result?.items)) {
    return result.items;
  }

  if (Array.isArray(result?.data?.items)) {
    return result.data.items;
  }

  if (Array.isArray(result?.data)) {
    return result.data;
  }

  return [];
};

export default function GoodsReceiptForm({ onSubmit, submitting = false }) {
  // API data
  const [orders, setOrders] = useState([]);
  const [locations, setLocations] = useState([]);

  // Form data
  const [poId, setPoId] = useState("");
  const [items, setItems] = useState([]);
  const [stockLocationId, setStockLocationId] = useState("");

  const [receivedDate, setReceivedDate] = useState(
    new Date().toISOString().slice(0, 10),
  );

  const [notes, setNotes] = useState("");

  // Loading and error states
  const [loading, setLoading] = useState(true);
  const [loadingItems, setLoadingItems] = useState(false);
  const [error, setError] = useState("");
  const [itemError, setItemError] = useState("");

  // --------------------------------------------------
  // LOAD APPROVED PURCHASE ORDERS AND STOCK LOCATIONS
  // --------------------------------------------------

  const loadReceiptData = useCallback(async () => {
    setLoading(true);
    setError("");

    const results = await Promise.allSettled([
      purchaseService.getPurchaseOrders(),
      purchaseService.getStockLocations(),
    ]);

    const errors = [];

    // Purchase orders
    if (results[0].status === "fulfilled") {
      const result = results[0].value;

      console.log("Purchase orders API result:", result);

      const purchaseOrders = Array.isArray(result?.data)
        ? result.data
        : Array.isArray(result)
          ? result
          : [];

      console.log("Purchase orders extracted:", purchaseOrders);

      const approvedOrders = purchaseOrders.filter((order) => {
        const status = String(order.status || "")
          .trim()
          .toLowerCase();

        return ["approved", "partially_received"].includes(status);
      });

      console.log("Orders available for receiving:", approvedOrders);

      setOrders(approvedOrders);
    } else {
      const requestError = results[0].reason;

      console.error(
        "Purchase orders API error:",
        requestError?.response?.data || requestError,
      );

      errors.push(
        `Purchase orders: ${getErrorMessage(
          requestError,
          "Unable to load purchase orders.",
        )}`,
      );
    }

    // Stock locations
    if (results[1].status === "fulfilled") {
      const result = results[1].value;

      console.log("Stock locations API result:", result);

      const stockLocations = Array.isArray(result)
        ? result
        : Array.isArray(result?.data)
          ? result.data
          : [];

      console.log("Stock locations extracted:", stockLocations);

      setLocations(stockLocations);
    } else {
      const requestError = results[1].reason;

      console.error(
        "Stock locations API error:",
        requestError?.response?.data || requestError,
      );

      errors.push(
        `Stock locations: ${getErrorMessage(
          requestError,
          "Unable to load stock locations.",
        )}`,
      );
    }

    setError(errors.join(" "));

    setLoading(false);
  }, []);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      void loadReceiptData();
    }, 0);

    return () => clearTimeout(timeoutId);
  }, [loadReceiptData]);

  // --------------------------------------------------
  // SELECT PURCHASE ORDER AND LOAD OUTSTANDING ITEMS
  // --------------------------------------------------

  const selectPo = async (id) => {
    setPoId(id);
    setItems([]);
    setItemError("");

    if (!id) {
      return;
    }

    setLoadingItems(true);

    try {
      const result = await purchaseService.getReceivableItems(id);

      console.log("Receivable items API result:", result);

      const source = getReceivableItems(result);

      console.log("Receivable items extracted:", source);

      const formattedItems = source.map((item) => ({
        ...item,

        // Preserve the original purchase-order item ID.
        purchase_order_item_id: item.purchase_order_item_id ?? item.id,

        quantity_received_now: 0,
      }));

      setItems(formattedItems);

      if (formattedItems.length === 0) {
        setItemError(
          "This purchase order has no outstanding items available for receiving.",
        );
      }
    } catch (error) {
      console.error(
        "Receivable items loading error:",
        error?.response?.data || error,
      );

      setItemError(
        getErrorMessage(
          error,
          "Could not load outstanding purchase-order items.",
        ),
      );
    } finally {
      setLoadingItems(false);
    }
  };

  // --------------------------------------------------
  // VALIDATE AND SUBMIT GOODS RECEIPT
  // --------------------------------------------------

  const submit = (event) => {
    event.preventDefault();

    setError("");
    setItemError("");

    if (!poId) {
      setError("Please select an approved purchase order.");
      return;
    }

    if (!stockLocationId) {
      setError("Please select a stock location.");
      return;
    }

    if (!receivedDate) {
      setError("Please select the received date.");
      return;
    }

    if (loadingItems) {
      setError("Please wait until the purchase-order items finish loading.");
      return;
    }

    const receivedItems = items
      .filter((item) => Number(item.quantity_received_now) > 0)
      .map((item) => ({
        purchase_order_item_id: Number(item.purchase_order_item_id),

        product_variant_id: Number(item.product_variant_id),

        quantity_received: Number(item.quantity_received_now),
      }));

    if (!receivedItems.length) {
      setError("Enter a received quantity for at least one item.");
      return;
    }

    const invalidItem = receivedItems.some(
      (item) =>
        !Number.isFinite(item.quantity_received) ||
        item.quantity_received <= 0 ||
        !Number.isFinite(item.purchase_order_item_id) ||
        !Number.isFinite(item.product_variant_id),
    );

    if (invalidItem) {
      setError("One or more received items contain invalid information.");
      return;
    }

    const payload = {
      purchase_order_id: Number(poId),
      stock_location_id: Number(stockLocationId),
      received_date: receivedDate,
      notes: notes.trim() || null,
      items: receivedItems,
    };

    onSubmit(payload);
  };

  // --------------------------------------------------
  // LOADING SCREEN
  // --------------------------------------------------

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
        Loading receipt data...
      </div>
    );
  }

  // --------------------------------------------------
  // FORM
  // --------------------------------------------------

  return (
    <form onSubmit={submit} className="space-y-5">
      {/* API loading errors */}
      {error && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
        >
          <p>{error}</p>

          <button
            type="button"
            onClick={loadReceiptData}
            className="inline-flex w-fit items-center gap-2 font-semibold hover:underline"
          >
            <RefreshCw size={15} />
            Retry loading
          </button>
        </div>
      )}

      {/* Purchase order and receiving information */}
      <section className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:grid-cols-2">
        {/* Approved purchase order */}
        <label className="text-sm font-semibold text-slate-700 md:col-span-2">
          Approved purchase order
          <select
            required
            value={poId}
            onChange={(event) => selectPo(event.target.value)}
            className={inputClass}
          >
            <option value="">Choose approved PO</option>

            {orders.map((order) => (
              <option key={order.id} value={order.id}>
                {order.po_number || `PO-${order.id}`}
                {" — "}
                {order.supplier?.name || "Supplier"}
              </option>
            ))}
          </select>
          {orders.length === 0 && (
            <span className="mt-1 block text-xs font-normal text-amber-600">
              No approved or partially received purchase orders are available.
            </span>
          )}
        </label>

        {/* Stock location */}
        <label className="text-sm font-semibold text-slate-700">
          Stock location
          <select
            required
            value={stockLocationId}
            onChange={(event) => setStockLocationId(event.target.value)}
            className={inputClass}
          >
            <option value="">Choose stock location</option>

            {locations.map((location) => (
              <option key={location.id} value={location.id}>
                {location.name}
              </option>
            ))}
          </select>
          {locations.length === 0 && (
            <span className="mt-1 block text-xs font-normal text-amber-600">
              No stock locations are available.
            </span>
          )}
        </label>

        {/* Received date */}
        <label className="text-sm font-semibold text-slate-700">
          Received date
          <input
            required
            type="date"
            value={receivedDate}
            onChange={(event) => setReceivedDate(event.target.value)}
            className={inputClass}
          />
        </label>

        {/* Notes */}
        <label className="text-sm font-semibold text-slate-700 md:col-span-2">
          Notes
          <textarea
            rows="2"
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="Additional receiving information..."
            className={inputClass}
          />
        </label>
      </section>

      {/* Outstanding purchase-order items */}
      {poId && (
        <section className="space-y-3">
          {loadingItems ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              Loading outstanding purchase-order items...
            </div>
          ) : itemError ? (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
              {itemError}
            </div>
          ) : (
            <GoodsReceiptItems items={items} onChange={setItems} />
          )}
        </section>
      )}

      {!poId && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          Select an approved purchase order to load its outstanding items.
        </div>
      )}

      {/* Submit */}
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={
            submitting ||
            loadingItems ||
            !poId ||
            !stockLocationId ||
            items.length === 0
          }
          className="inline-flex items-center gap-2 rounded-xl bg-quantum px-5 py-3 font-semibold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Save size={17} />

          {submitting ? "Saving..." : "Save GRN draft"}
        </button>
      </div>
    </form>
  );
}
