import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Package, Plus, RefreshCw } from "lucide-react";

import { getProducts, deleteProduct } from "../productService";
import { getCategories } from "../../categories/categoryService";
import { getBrands } from "../../brands/brandService";
import ProductToolbar from "../components/ProductToolbar";
import ProductTable from "../components/ProductTable";

const PAGE_SIZE = 10;

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [brand, setBrand] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  const load = useCallback(async () => {
    try {
      const [productData, categoryData, brandData] = await Promise.all([
        getProducts(),
        getCategories(),
        getBrands(),
      ]);

      setError("");
      setProducts(productData);
      setCategories(categoryData);
      setBrands(brandData);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load catalog information.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const refresh = () => {
    setLoading(true);
    setError("");
    load();
  };

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      load();
    }, 0);

    return () => clearTimeout(timeoutId);
  }, [load]);

  const filtered = useMemo(() => {
    let result = [...products];
    const term = search.trim().toLowerCase();

    if (term) {
      result = result.filter((item) =>
        [item.name, item.product_code, item.slug]
          .filter(Boolean)
          .some((value) => value.toLowerCase().includes(term)),
      );
    }

    if (category) {
      result = result.filter((item) => String(item.category_id) === category);
    }

    if (brand) {
      result = result.filter((item) => String(item.brand_id) === brand);
    }

    if (status) {
      result = result.filter((item) => item.status === status);
    }

    switch (sort) {
      case "oldest":
        result.sort((a, b) => a.id - b.id);
        break;
      case "name-asc":
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case "name-desc":
        result.sort((a, b) => b.name.localeCompare(a.name));
        break;
      case "code-asc":
        result.sort((a, b) =>
          (a.product_code || "").localeCompare(b.product_code || ""),
        );
        break;
      default:
        result.sort((a, b) => b.id - a.id);
    }

    return result;
  }, [products, search, category, brand, status, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const start = (page - 1) * PAGE_SIZE;
  const visible = filtered.slice(start, start + PAGE_SIZE);

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete "${product.name}"?`)) return;

    setDeletingId(product.id);

    try {
      await deleteProduct(product.id);
      setProducts((old) => old.filter((item) => item.id !== product.id));
    } catch (err) {
      window.alert(err.response?.data?.message || "Unable to delete product.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm text-slate-500">Catalog / Products</p>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">Products</h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage your product catalog and product information.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={refresh}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw size={16} /> Refresh
          </button>

          <Link
            to="/dashboard/products/create"
            className="inline-flex items-center gap-2 rounded-xl bg-quantum px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <Plus size={17} /> Add product
          </Link>
        </div>
      </header>

      <div className="grid gap-4 sm:grid-cols-3">
        <Metric label="Total products" value={products.length} />
        <Metric
          label="Active products"
          value={products.filter((item) => item.status === "active").length}
        />
        <Metric label="Matching results" value={filtered.length} />
      </div>

      <ProductToolbar
        search={search}
        setSearch={(value) => {
          setPage(1);
          setSearch(value);
        }}
        category={category}
        setCategory={(value) => {
          setPage(1);
          setCategory(value);
        }}
        brand={brand}
        setBrand={(value) => {
          setPage(1);
          setBrand(value);
        }}
        status={status}
        setStatus={(value) => {
          setPage(1);
          setStatus(value);
        }}
        sort={sort}
        setSort={(value) => {
          setPage(1);
          setSort(value);
        }}
        categories={categories}
        brands={brands}
      />

      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
          <button onClick={refresh} className="font-semibold underline">
            Retry
          </button>
        </div>
      )}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="font-semibold text-slate-900">Product directory</h2>
            <p className="mt-1 text-xs text-slate-500">
              Records loaded from your Laravel API.
            </p>
          </div>
          <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-quantum">
            {filtered.length} records
          </span>
        </div>

        {loading ? (
          <div className="space-y-3 p-5">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-14 animate-pulse rounded-xl bg-slate-100"
              />
            ))}
          </div>
        ) : (
          <>
            <ProductTable
              products={visible}
              onDelete={handleDelete}
              deletingId={deletingId}
            />

            {filtered.length > 0 && (
              <div className="flex flex-col justify-between gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center">
                <p className="text-xs text-slate-500">
                  Showing {start + 1}–
                  {Math.min(start + PAGE_SIZE, filtered.length)} of{" "}
                  {filtered.length}
                </p>

                <div className="flex items-center gap-3">
                  <button
                    disabled={page === 1}
                    onClick={() => setPage((p) => p - 1)}
                    className="rounded-lg border border-slate-200 px-3 py-2 text-sm disabled:opacity-40"
                  >
                    Previous
                  </button>

                  <span className="text-sm text-slate-600">
                    {page} / {totalPages}
                  </span>

                  <button
                    disabled={page === totalPages}
                    onClick={() => setPage((p) => p + 1)}
                    className="rounded-lg border border-slate-200 px-3 py-2 text-sm disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </section>

      <p className="text-xs text-slate-500">
        Note: pagination, searching, filtering, and sorting currently operate on
        the API response in the browser. Database pagination is not yet
        implemented in your Laravel controller.
      </p>
    </div>
  );
}

function Metric({ label, value }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">{label}</p>
        <Package size={18} className="text-quantum" />
      </div>
      <p className="mt-3 text-2xl font-bold text-slate-900">{value}</p>
    </div>
  );
}
