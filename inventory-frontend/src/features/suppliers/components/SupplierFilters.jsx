import { Search, X } from "lucide-react";

export default function SupplierFilters({
  search,
  setSearch,
  status,
  setStatus,
}) {
  const clearFilters = () => {
    setSearch("");
    setStatus("all");
  };

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 md:flex-row">
      <div className="relative flex-1">
        <Search
          size={18}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
        />

        <input
          type="text"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search supplier, contact, phone or email..."
          className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-quantum focus:ring-2 focus:ring-blue-100"
        />
      </div>

      <select
        value={status}
        onChange={(event) => setStatus(event.target.value)}
        className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-quantum"
      >
        <option value="all">All statuses</option>
        <option value="active">Active</option>
        <option value="inactive">Inactive</option>
      </select>

      <button
        type="button"
        onClick={clearFilters}
        className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-600 hover:bg-slate-50"
      >
        <X size={16} />
        Clear
      </button>
    </div>
  );
}
