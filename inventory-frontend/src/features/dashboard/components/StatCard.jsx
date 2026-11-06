import { ArrowUpRight } from "lucide-react";

function StatCard({ title, value, description, icon: Icon }) {
  return (
    <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>

          <h2 className="mt-3 text-2xl font-bold text-ink">{value}</h2>
        </div>

        <div className="rounded-xl bg-ice p-3 text-quantum">
          {Icon && <Icon size={22} />}
        </div>
      </div>

      <div className="mt-4 flex items-center gap-1 text-xs text-slate-500">
        <ArrowUpRight size={14} />
        <span>{description}</span>
      </div>
    </div>
  );
}

export default StatCard;
