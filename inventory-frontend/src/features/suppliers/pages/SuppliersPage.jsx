import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { Plus, RefreshCw } from "lucide-react";

import { fetchSuppliers, deleteSupplier } from "../supplierSlice";

import SupplierStats from "../components/SupplierStats";
import SupplierFilters from "../components/SupplierFilters";
import SupplierTable from "../components/SupplierTable";
import DeleteSupplierModal from "../components/DeleteSupplierModal";

export default function SuppliersPage() {
  const dispatch = useDispatch();

  const { suppliers, loading, deleting, error } = useSelector(
    (state) => state.suppliers,
  );

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const [actionError, setActionError] = useState("");

  const pageSize = 8;

  // Load suppliers when the page first opens.
  useEffect(() => {
    dispatch(fetchSuppliers());
  }, [dispatch]);

  // Search and filter supplier records.
  const filteredSuppliers = useMemo(() => {
    return suppliers.filter((supplier) => {
      const searchText = search.trim().toLowerCase();

      const searchableValues = [
        supplier.name,
        supplier.contact_person,
        supplier.phone,
        supplier.email,
      ];

      const matchesSearch =
        searchText === "" ||
        searchableValues.some((value) =>
          String(value || "")
            .toLowerCase()
            .includes(searchText),
        );

      const matchesStatus =
        status === "all" ||
        (status === "active" && supplier.is_active) ||
        (status === "inactive" && !supplier.is_active);

      return matchesSearch && matchesStatus;
    });
  }, [suppliers, search, status]);

  // Client-side pagination.
  const totalPages = Math.max(
    1,
    Math.ceil(filteredSuppliers.length / pageSize),
  );

  const currentPage = Math.min(page, totalPages);

  const paginatedSuppliers = filteredSuppliers.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  // Open delete confirmation.
  const handleDeleteRequest = (supplier) => {
    setActionError("");
    setSelectedSupplier(supplier);
  };

  // Confirm and delete supplier.
  const handleDelete = async () => {
    if (!selectedSupplier) return;

    setActionError("");

    try {
      await dispatch(deleteSupplier(selectedSupplier.id)).unwrap();

      setSelectedSupplier(null);
    } catch (error) {
      setActionError(
        typeof error === "string" ? error : "Unable to delete supplier.",
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-quantum">
            Procurement / Suppliers
          </p>

          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            Supplier Management
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage your supplier information and business relationships.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => dispatch(fetchSuppliers())}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>

          <Link
            to="/dashboard/suppliers/create"
            className="inline-flex items-center gap-2 rounded-xl bg-quantum px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
          >
            <Plus size={18} />
            Add Supplier
          </Link>
        </div>
      </div>

      {/* Statistics */}
      <SupplierStats suppliers={suppliers} />

      {/* API and action errors */}
      {(error || actionError) && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {actionError || error}
        </div>
      )}

      {/* Search and filters */}
      <SupplierFilters
        search={search}
        setSearch={(value) => {
          setSearch(value);
          setPage(1);
        }}
        status={status}
        setStatus={(value) => {
          setStatus(value);
          setPage(1);
        }}
      />

      {/* Supplier records */}
      {loading && suppliers.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <p className="text-sm text-slate-500">Loading suppliers...</p>
        </div>
      ) : (
        <>
          <SupplierTable
            suppliers={paginatedSuppliers}
            onDelete={handleDeleteRequest}
          />

          {/* Pagination */}
          <div className="flex flex-col justify-between gap-3 text-sm text-slate-500 sm:flex-row sm:items-center">
            <p>
              Showing{" "}
              {filteredSuppliers.length === 0
                ? 0
                : (currentPage - 1) * pageSize + 1}{" "}
              to {Math.min(currentPage * pageSize, filteredSuppliers.length)} of{" "}
              {filteredSuppliers.length} suppliers
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => setPage((previous) => previous - 1)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>

              <span className="px-2">
                Page {currentPage} of {totalPages}
              </span>

              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => setPage((previous) => previous + 1)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}

      {/* Delete modal */}
      <DeleteSupplierModal
        supplier={selectedSupplier}
        onClose={() => setSelectedSupplier(null)}
        onConfirm={handleDelete}
        loading={deleting}
      />
    </div>
  );
}
