import { ReceiptText } from "lucide-react";

const formatCurrency = (amount) => {
  return new Intl.NumberFormat("en-ET", {
    style: "currency",
    currency: "ETB",
    maximumFractionDigits: 2,
  }).format(Number(amount || 0));
};

const formatDate = (date) => {
  if (!date) return "N/A";

  return new Date(date).toLocaleDateString("en-ET", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

function RecentSales({ sales }) {
  const sortedSales = [...sales].sort(
    (a, b) =>
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
  );

  const recentSales = sortedSales.slice(0, 5);

  return (
    <div className="overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-sm">
      <div className="flex items-center gap-2 border-b border-slate-100 p-5">
        <ReceiptText className="text-quantum" size={20} />

        <div>
          <h3 className="font-semibold text-ink">Recent Sales</h3>
          <p className="text-xs text-slate-500">
            Latest transactions from your database
          </p>
        </div>
      </div>

      {recentSales.length === 0 ? (
        <div className="p-8 text-center text-sm text-slate-500">
          No sales records are available.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Invoice</th>
                <th className="px-5 py-3">Customer</th>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">Amount</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {recentSales.map((sale) => (
                <tr key={sale.id} className="hover:bg-slate-50">
                  <td className="whitespace-nowrap px-5 py-4 font-medium text-ink">
                    {sale.invoice_number || `Sale #${sale.id}`}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                    {sale.customer?.name || "Walk-in Customer"}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                    {formatDate(sale.created_at)}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 font-semibold text-ink">
                    {formatCurrency(sale.grand_total)}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        sale.status === "completed"
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {sale.status || "Unknown"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default RecentSales;
