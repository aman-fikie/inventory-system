export default function SupplierPaymentTable({ payments = [] }) {
  if (!payments.length) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
        No supplier payments found.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
      <table className="w-full min-w-175 text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase text-slate-500">
          <tr>
            {["Supplier", "Date", "Method", "Reference", "Amount"].map(
              (heading) => (
                <th key={heading} className="px-5 py-4">
                  {heading}
                </th>
              ),
            )}
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {payments.map((payment) => (
            <tr key={payment.id}>
              <td className="px-5 py-4 font-semibold">
                {payment.supplier?.name || "—"}
              </td>

              <td className="px-5 py-4">{payment.payment_date || "—"}</td>

              <td className="px-5 py-4 capitalize">
                {String(payment.payment_method || "—").replaceAll("_", " ")}
              </td>

              <td className="px-5 py-4">{payment.reference_number || "—"}</td>

              <td className="px-5 py-4 font-bold">
                {Number(payment.amount || 0).toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                })}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
