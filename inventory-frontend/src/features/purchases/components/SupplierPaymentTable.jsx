const money = (value) =>
  Number(value || 0).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export default function SupplierPaymentTable({ payments }) {
  if (!payments.length)
    return (
      <div className="rounded-2xl border bg-white p-10 text-center text-slate-500">
        No supplier payments found.
      </div>
    );

  return (
    <div className="overflow-x-auto rounded-2xl border bg-white">
      <table className="w-full min-w-187.5 text-left text-sm">
        <thead className="bg-slate-50 text-slate-500">
          <tr>
            {[
              "Reference",
              "Supplier",
              "Purchase order",
              "Date",
              "Method",
              "Amount",
            ].map((x) => (
              <th key={x} className="p-4">
                {x}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y">
          {payments.map((payment) => (
            <tr key={payment.id}>
              <td className="p-4 font-semibold">{payment.payment_reference}</td>
              <td className="p-4">{payment.supplier?.name || "—"}</td>
              <td className="p-4">
                {payment.purchase_order?.po_number || "—"}
              </td>
              <td className="p-4">{payment.payment_date}</td>
              <td className="p-4 capitalize">
                {String(payment.payment_method || "").replaceAll("_", " ")}
              </td>
              <td className="p-4 font-semibold">{money(payment.amount)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
