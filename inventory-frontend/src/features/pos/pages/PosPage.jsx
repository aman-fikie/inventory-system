import { useEffect, useMemo, useState } from "react";
import { Minus, Plus, Search, ShoppingCart, Trash2, X } from "lucide-react";

import { getProducts } from "../../products/productService";
import inventoryService from "../../inventory/inventoryService";
import customerService from "../../customers/customerService";
import posService from "../posService";
import salesService from "../../sales/salesService";
import { formatCurrency } from "../../../utils/format";

export default function PosPage() {
  const [registers, setRegisters] = useState([]);
  const [session, setSession] = useState(null);
  const [products, setProducts] = useState([]);
  const [balances, setBalances] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [cart, setCart] = useState([]);
  const [search, setSearch] = useState("");
  const [customerId, setCustomerId] = useState("");
  const [discountTotal, setDiscountTotal] = useState(0);
  const [taxTotal, setTaxTotal] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [amountTendered, setAmountTendered] = useState("");
  const [openingBalance, setOpeningBalance] = useState("0");
  const [registerId, setRegisterId] = useState("");
  const [closingBalance, setClosingBalance] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [lastSale, setLastSale] = useState(null);

  const loadPos = async () => {
    setLoading(true);
    setError("");

    try {
      const [registerResult, sessionResult, productResult, balanceResult, customerResult] =
        await Promise.all([
          posService.getRegisters(),
          posService.getSessions({ status: "open" }),
          getProducts(),
          inventoryService.getStockBalances(),
          customerService.getCustomers(),
        ]);

      setRegisters(registerResult);
      setSession(sessionResult[0] || null);
      setProducts(productResult);
      setBalances(balanceResult.data);
      setCustomers(customerResult);

      if (registerResult[0] && !registerId) {
        setRegisterId(String(registerResult[0].id));
      }
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to load POS. Check registers, products and permissions.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timeoutId = window.setTimeout(loadPos, 0);
    return () => window.clearTimeout(timeoutId);
  }, []);

  const catalog = useMemo(() => {
    const rows = [];

    products.forEach((product) => {
      (product.variants || []).forEach((variant) => {
        if (variant.is_active === false) return;

        const available = balances
          .filter(
            (balance) =>
              Number(balance.product_variant_id) === Number(variant.id),
          )
          .reduce((sum, balance) => sum + Number(balance.quantity_on_hand || 0), 0);

        rows.push({
          product,
          variant,
          available,
        });
      });
    });

    const keyword = search.trim().toLowerCase();
    if (!keyword) return rows;

    return rows.filter(({ product, variant }) =>
      `${product.name} ${variant.variant_name} ${variant.sku || ""}`
        .toLowerCase()
        .includes(keyword),
    );
  }, [products, balances, search]);

  const subtotal = cart.reduce(
    (sum, item) => sum + item.quantity * item.unit_price - item.discount,
    0,
  );
  const grandTotal = Math.max(0, subtotal - Number(discountTotal || 0) + Number(taxTotal || 0));
  const tendered = Number(amountTendered || 0);
  const changeDue = Math.max(0, tendered - grandTotal);

  const addToCart = (row) => {
    if (row.available <= 0) {
      setError("This product variant has no available stock.");
      return;
    }

    const existing = cart.find((item) => item.variant.id === row.variant.id);
    if (existing && existing.quantity >= row.available) {
      setError("Cart quantity cannot exceed available stock.");
      return;
    }

    setError("");
    setCart((current) => {
      const currentItem = current.find((item) => item.variant.id === row.variant.id);
      if (currentItem) {
        return current.map((item) =>
          item.variant.id === row.variant.id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      }

      return [
        ...current,
        {
          variant: row.variant,
          product: row.product,
          quantity: 1,
          unit_price: Number(row.variant.selling_price || 0),
          discount: 0,
        },
      ];
    });
  };

  const updateCartQty = (variantId, quantity) => {
    const balance = balances
      .filter((row) => Number(row.product_variant_id) === Number(variantId))
      .reduce((sum, row) => sum + Number(row.quantity_on_hand || 0), 0);
    const nextQuantity = Math.max(1, Number(quantity) || 1);
    if (nextQuantity > balance) {
      setError(`Only ${balance} unit(s) are currently available.`);
      return;
    }
    setError("");
    setCart((current) =>
      current.map((item) =>
        item.variant.id === variantId ? { ...item, quantity: nextQuantity } : item,
      ),
    );
  };

  const openRegister = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      const opened = await posService.openSession({
        register_id: Number(registerId),
        opening_balance: Number(openingBalance || 0),
      });
      setSession(opened);
      setMessage("Register session opened.");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to open the register.");
    } finally {
      setSaving(false);
    }
  };

  const checkout = async () => {
    if (!session) return;
    if (cart.length === 0) {
      setError("Add at least one product to the cart.");
      return;
    }
    if (tendered + 0.000001 < grandTotal) {
      setError("Amount tendered is less than the sale total.");
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const sale = await salesService.createSale({
        pos_session_id: session.id,
        customer_id: customerId ? Number(customerId) : null,
        discount_total: Number(discountTotal || 0),
        tax_total: Number(taxTotal || 0),
        items: cart.map((item) => ({
          product_variant_id: item.variant.id,
          quantity: item.quantity,
          unit_price: item.unit_price,
          discount: item.discount,
        })),
        payments: [
          {
            payment_method: paymentMethod,
            amount: tendered,
          },
        ],
      });

      setLastSale(sale);
      setCart([]);
      setDiscountTotal(0);
      setTaxTotal(0);
      setAmountTendered("");
      setMessage(`Sale ${sale.invoice_number} completed.`);
      await loadPos();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to complete the sale.");
    } finally {
      setSaving(false);
    }
  };

  const closeRegister = async (event) => {
    event.preventDefault();
    if (!session) return;

    setSaving(true);
    setError("");

    try {
      await posService.closeSession(session.id, {
        closing_balance: Number(closingBalance || 0),
      });
      setSession(null);
      setCart([]);
      setMessage("Register session closed.");
      await loadPos();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to close the register.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="text-sm text-slate-500">Loading point of sale...</p>;
  }

  if (!session) {
    return (
      <div className="mx-auto max-w-xl space-y-6">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-quantum">
            Point of sale
          </p>
          <h1 className="mt-1 text-2xl font-bold text-ink">Open a register</h1>
          <p className="mt-1 text-sm text-slate-500">
            A POS session must be open before sales can be processed.
          </p>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <form
          onSubmit={openRegister}
          className="space-y-4 rounded-2xl border border-blue-100 bg-white p-6 shadow-sm"
        >
          <label className="block text-sm font-medium text-ink">
            Register
            <select
              value={registerId}
              onChange={(event) => setRegisterId(event.target.value)}
              required
              className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-quantum"
            >
              <option value="">Select a register</option>
              {registers.map((register) => (
                <option key={register.id} value={register.id}>
                  {register.name} {register.store?.name ? `· ${register.store.name}` : ""}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-sm font-medium text-ink">
            Opening cash
            <input
              type="number"
              min="0"
              step="0.01"
              value={openingBalance}
              onChange={(event) => setOpeningBalance(event.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-quantum"
            />
          </label>

          <button
            type="submit"
            disabled={saving || registers.length === 0}
            className="w-full rounded-xl bg-quantum py-3 text-sm font-semibold text-white disabled:opacity-60"
          >
            {saving ? "Opening..." : "Open session"}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-quantum">
            Point of sale
          </p>
          <h1 className="mt-1 text-2xl font-bold text-ink">
            {session.register?.name || "Active register"}
          </h1>
          <p className="text-sm text-slate-500">
            Cashier {session.user?.name || "current user"} · Opening{" "}
            {formatCurrency(session.opening_balance)}
          </p>
        </div>

        <form onSubmit={closeRegister} className="flex gap-2">
          <input
            type="number"
            min="0"
            step="0.01"
            required
            value={closingBalance}
            onChange={(event) => setClosingBalance(event.target.value)}
            placeholder="Closing cash"
            className="w-36 rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-quantum"
          />
          <button
            type="submit"
            className="rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600"
          >
            Close session
          </button>
        </form>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}
      {message && (
        <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          {message}
        </div>
      )}

      <div className="grid gap-5 xl:grid-cols-5">
        <section className="space-y-4 xl:col-span-3">
          <div className="relative">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search products, variants or SKU..."
              className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-quantum"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {catalog.map((row) => (
              <button
                key={row.variant.id}
                type="button"
                onClick={() => addToCart(row)}
                disabled={row.available <= 0}
                className="rounded-2xl border border-blue-100 bg-white p-4 text-left shadow-sm transition hover:border-quantum disabled:cursor-not-allowed disabled:opacity-50"
              >
                <p className="font-semibold text-ink">{row.product.name}</p>
                <p className="mt-1 text-xs text-slate-500">
                  {row.variant.variant_name} · {row.variant.sku || "No SKU"}
                </p>
                <div className="mt-3 flex items-center justify-between">
                  <span className="font-bold text-quantum">
                    {formatCurrency(row.variant.selling_price)}
                  </span>
                  <span className={`text-xs font-semibold ${row.available > 0 ? "text-green-700" : "text-red-600"}`}>
                    {row.available > 0 ? `${row.available} available` : "Out of stock"}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>

        <aside className="space-y-4 rounded-2xl border border-blue-100 bg-white p-5 shadow-sm xl:col-span-2">
          <div className="flex items-center gap-2">
            <ShoppingCart className="text-quantum" size={20} />
            <h2 className="font-semibold text-ink">Cart</h2>
          </div>

          <select
            value={customerId}
            onChange={(event) => setCustomerId(event.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-quantum"
          >
            <option value="">Walk-in customer</option>
            {customers.map((customer) => (
              <option key={customer.id} value={customer.id}>
                {customer.name}
              </option>
            ))}
          </select>

          <div className="max-h-72 space-y-3 overflow-y-auto">
            {cart.map((item) => (
              <div key={item.variant.id} className="rounded-xl bg-ice/60 p-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium text-ink">{item.product.name}</p>
                    <p className="text-xs text-slate-500">{item.variant.variant_name}</p>
                  </div>
                  <button type="button" onClick={() => setCart((current) => current.filter((row) => row.variant.id !== item.variant.id))}>
                    <Trash2 size={16} className="text-red-500" />
                  </button>
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <button type="button" onClick={() => updateCartQty(item.variant.id, item.quantity - 1)}>
                      <Minus size={14} />
                    </button>
                    <span className="w-6 text-center text-sm">{item.quantity}</span>
                    <button type="button" onClick={() => updateCartQty(item.variant.id, item.quantity + 1)}>
                      <Plus size={14} />
                    </button>
                  </div>
                  <span className="text-sm font-semibold">
                    {formatCurrency(item.quantity * item.unit_price - item.discount)}
                  </span>
                </div>
              </div>
            ))}

            {cart.length === 0 && (
              <p className="py-8 text-center text-sm text-slate-500">
                Select products to start a sale.
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="text-xs font-medium text-slate-500">
              Discount
              <input
                type="number"
                min="0"
                step="0.01"
                value={discountTotal}
                onChange={(event) => setDiscountTotal(event.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </label>
            <label className="text-xs font-medium text-slate-500">
              Tax
              <input
                type="number"
                min="0"
                step="0.01"
                value={taxTotal}
                onChange={(event) => setTaxTotal(event.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </label>
          </div>

          <div className="space-y-1 text-sm">
            <div className="flex justify-between text-slate-500">
              <span>Subtotal</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between font-bold text-ink">
              <span>Total</span>
              <span>{formatCurrency(grandTotal)}</span>
            </div>
          </div>

          <select
            value={paymentMethod}
            onChange={(event) => setPaymentMethod(event.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
          >
            <option value="cash">Cash</option>
            <option value="card">Card</option>
            <option value="mobile_money">Mobile money</option>
            <option value="store_credit">Store credit</option>
          </select>

          <input
            type="number"
            min="0"
            step="0.01"
            value={amountTendered}
            onChange={(event) => setAmountTendered(event.target.value)}
            placeholder="Amount tendered"
            className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-quantum"
          />

          <p className="text-sm text-slate-500">Change due: {formatCurrency(changeDue)}</p>

          <button
            type="button"
            onClick={checkout}
            disabled={saving}
            className="w-full rounded-xl bg-quantum py-3 text-sm font-semibold text-white disabled:opacity-60"
          >
            {saving ? "Processing..." : "Complete sale"}
          </button>

          {lastSale && (
            <div className="rounded-xl border border-blue-100 bg-ice p-3 text-sm">
              <div className="flex items-center justify-between">
                <p className="font-semibold text-ink">Last invoice</p>
                <button type="button" onClick={() => setLastSale(null)}>
                  <X size={14} />
                </button>
              </div>
              <p className="mt-1">{lastSale.invoice_number}</p>
              <p>{formatCurrency(lastSale.grand_total)}</p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
