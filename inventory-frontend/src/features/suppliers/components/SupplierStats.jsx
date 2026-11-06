import { Building2, CheckCircle2, Users, Wallet } from "lucide-react";

const formatMoney = (value) =>
  Number(value || 0).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export default function SupplierStats({ suppliers = [] }) {
  const totalSuppliers = suppliers.length;

  const activeSuppliers = suppliers.filter(
    (supplier) => supplier.is_active,
  ).length;

  const inactiveSuppliers = totalSuppliers - activeSuppliers;

  const totalCurrentBalance = suppliers.reduce(
    (total, supplier) => total + Number(supplier.current_balance || 0),
    0,
  );

  const stats = [
    {
      title: "Total Suppliers",
      value: totalSuppliers.toLocaleString(),
      icon: Building2,
      iconStyle: "bg-blue-50 text-blue-600",
    },
    {
      title: "Active Suppliers",
      value: activeSuppliers.toLocaleString(),
      icon: CheckCircle2,
      iconStyle: "bg-green-50 text-green-600",
    },
    {
      title: "Inactive Suppliers",
      value: inactiveSuppliers.toLocaleString(),
      icon: Users,
      iconStyle: "bg-slate-100 text-slate-600",
    },
    {
      title: "Current Balance",
      value: formatMoney(totalCurrentBalance),
      icon: Wallet,
      iconStyle: "bg-cyan-50 text-cyan-700",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((item) => {
        const Icon = item.icon;

        return (
          <div
            key={item.title}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">{item.title}</p>

              <div className={`rounded-xl p-3 ${item.iconStyle}`}>
                <Icon size={21} />
              </div>
            </div>

            <p className="mt-4 wrap-break-word text-2xl font-bold text-slate-900">
              {item.value}
            </p>
          </div>
        );
      })}
    </div>
  );
}
