import { Search } from "lucide-react";

export default function ProductToolbar({
  search,
  setSearch,
  category,
  setCategory,
  brand,
  setBrand,
  status,
  setStatus,
  sort,
  setSort,
  categories,
  brands,
}) {
  const selectClass =
    "rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-quantum";

  return (
    <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm xl:grid-cols-[minmax(220px,1fr)_repeat(4,minmax(130px,170px))]">
      <div className="relative">
        <Search
          size={18}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
        />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products..."
          className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-3 text-sm outline-none focus:border-quantum focus:bg-white"
        />
      </div>

      <select
        value={category}
        onChange={(e) => setCategory(e.target.value)}
        className={selectClass}
      >
        <option value="">All categories</option>
        {categories.map((item) => (
          <option key={item.id} value={item.id}>
            {item.name}
          </option>
        ))}
      </select>

      <select
        value={brand}
        onChange={(e) => setBrand(e.target.value)}
        className={selectClass}
      >
        <option value="">All brands</option>
        {brands.map((item) => (
          <option key={item.id} value={item.id}>
            {item.name}
          </option>
        ))}
      </select>

      <select
        value={status}
        onChange={(e) => setStatus(e.target.value)}
        className={selectClass}
      >
        <option value="">All statuses</option>
        {["draft", "active", "inactive", "archived"].map((value) => (
          <option key={value} value={value}>
            {value.charAt(0).toUpperCase() + value.slice(1)}
          </option>
        ))}
      </select>

      <select
        value={sort}
        onChange={(e) => setSort(e.target.value)}
        className={selectClass}
      >
        <option value="newest">Newest first</option>
        <option value="oldest">Oldest first</option>
        <option value="name-asc">Name A–Z</option>
        <option value="name-desc">Name Z–A</option>
        <option value="code-asc">Code A–Z</option>
      </select>
    </div>
  );
}
