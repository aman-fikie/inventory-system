import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import customerService from "../customerService";
import { formatCurrency, formatDate } from "../../../utils/format";
import usePermission from "../../../hooks/usePermission";

export default function CustomerDetailsPage() {
  const { id } = useParams();
  const { can } = usePermission();
  const [customer, setCustomer] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    customerService
      .getCustomer(id)
      .then(setCustomer)
      .catch((requestError) => {
        setError(
          requestError.response?.data?.message || "Unable to load customer.",
        );
      });
  }, [id]);

  if (error) {
    return <p className="text-sm text-red-600">{error}</p>;
  }

  if (!customer) {
    return <p className="text-sm text-slate-500">Loading customer...</p>;
  }

  const sales = customer.sales || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <Link to="/dashboard/customers" className="text-sm font-semibold text-quantum">
            Customers
          </Link>
          <h1 className="mt-2 text-2xl font-bold text-ink">{customer.name}</h1>
          <p className="mt-1 text-sm text-slate-500">{customer.phone}</p>
        </div>

        {can("update customer") && (
          <Link
            to={`/dashboard/customers/${id}/edit`}
            className="rounded-xl bg-quantum px-4 py-2.5 text-sm font-semibold text-white"
          >
            Edit customer
          </Link>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Email</p>
          <p className="mt-2 font-semibold text-ink">{customer.email || "—"}</p>
        </div>
        <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Store credit</p>
          <p className="mt-2 font-semibold text-ink">
            {formatCurrency(customer.store_credit_balance)}
          </p>
        </div>
        <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Sales</p>
          <p className="mt-2 font-semibold text-ink">{sales.length}</p>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-5">
          <h2 className="font-semibold text-ink">Transaction history</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Invoice</th>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">Amount</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sales.map((sale) => (
                <tr key={sale.id}>
                  <td className="px-5 py-4">
                    <Link
                      to={`/dashboard/sales/${sale.id}`}
                      className="font-medium text-quantum hover:underline"
                    >
                      {sale.invoice_number}
                    </Link>
                  </td>
                  <td className="px-5 py-4">{formatDate(sale.created_at)}</td>
                  <td className="px-5 py-4">{formatCurrency(sale.grand_total)}</td>
                  <td className="px-5 py-4 capitalize">{sale.status}</td>
                </tr>
              ))}
              {sales.length === 0 && (
                <tr>
                  <td colSpan="4" className="p-8 text-center text-slate-500">
                    No sales have been recorded for this customer.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
