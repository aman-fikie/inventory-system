import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Users,
  UserPlus,
  Search,
  Pencil,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";

import { getUsers, getRoles, createUser, updateUser } from "../userService";

import UserFormModal from "../components/UserFormModal";

import { useSelector } from "react-redux";
import SectionError from "../../dashboard/components/SectionError";

function UsersPage() {
  const currentUser = useSelector((state) => state.auth.user);

  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
    total: 0,
  });

  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  const loadData = useCallback(async (page = 1) => {
    setLoading(true);
    setError("");

    try {
      const [userResponse, roleResponse] = await Promise.all([
        getUsers(page),
        getRoles(),
      ]);

      setUsers(userResponse.data || []);
      setPagination(
        userResponse.meta || {
          current_page: 1,
          last_page: 1,
          total: 0,
        },
      );
      setRoles(roleResponse || []);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to retrieve users. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => loadData(1), 0);

    return () => window.clearTimeout(timeoutId);
  }, [loadData]);

  const filteredUsers = useMemo(() => {
    const searchTerm = search.trim().toLowerCase();

    if (!searchTerm) return users;

    return users.filter((user) =>
      `${user.name} ${user.email}`.toLowerCase().includes(searchTerm),
    );
  }, [users, search]);

  const openCreateModal = () => {
    setSelectedUser(null);
    setModalOpen(true);
    setSuccess("");
  };

  const openEditModal = (user) => {
    setSelectedUser(user);
    setModalOpen(true);
    setSuccess("");
  };

  const closeModal = () => {
    if (saving) return;

    setModalOpen(false);
    setSelectedUser(null);
  };

  const handleSubmit = async (payload) => {
    setSaving(true);

    try {
      if (selectedUser) {
        await updateUser(selectedUser.id, payload);
        setSuccess("User information updated successfully.");
      } else {
        await createUser(payload);
        setSuccess("New user created successfully.");
      }

      setModalOpen(false);
      setSelectedUser(null);

      await loadData(pagination.current_page);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="text-quantum" size={25} />

            <h1 className="text-2xl font-bold text-ink">User Management</h1>
          </div>

          <p className="mt-1 text-sm text-slate-500">
            Create user accounts and manage their assigned roles.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => loadData(pagination.current_page)}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-ink hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>

          <button
            onClick={openCreateModal}
            className="flex items-center gap-2 rounded-xl bg-quantum px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <UserPlus size={17} />
            Add User
          </button>
        </div>
      </div>

      {/* Success message */}
      {success && (
        <div className="rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          {success}
        </div>
      )}

      {/* Error message */}
      {error && <SectionError message={error} />}

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Total Registered Users</p>
            <Users className="text-quantum" size={22} />
          </div>

          <p className="mt-3 text-3xl font-bold text-ink">{pagination.total}</p>
        </div>

        <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Available Roles</p>
            <ShieldCheck className="text-quantum" size={22} />
          </div>

          <p className="mt-3 text-3xl font-bold text-ink">{roles.length}</p>
        </div>
      </div>

      {/* Users table */}
      <div className="overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-semibold text-ink">Registered Accounts</h2>

            <p className="mt-1 text-xs text-slate-500">
              User records retrieved from your Laravel database.
            </p>
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search this page..."
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-quantum"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-3 p-12">
            <div className="h-6 w-6 animate-spin rounded-full border-4 border-quantum border-t-transparent" />
            <span className="text-sm text-slate-500">Loading users...</span>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-4">User</th>
                    <th className="px-5 py-4">Email Address</th>
                    <th className="px-5 py-4">Role</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Account ID</th>
                    <th className="px-5 py-4 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredUsers.map((user) => {
                    const roleNames = (user.roles || []).map(
                      (role) => role.name,
                    );

                    const isCurrentUser =
                      String(user.id) === String(currentUser?.id);

                    return (
                      <tr key={user.id} className="hover:bg-slate-50">
                        <td className="whitespace-nowrap px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-ice font-semibold text-quantum">
                              {user.name?.charAt(0)?.toUpperCase() || "U"}
                            </div>

                            <div>
                              <p className="font-medium text-ink">
                                {user.name}
                                {isCurrentUser && (
                                  <span className="ml-2 text-xs text-quantum">
                                    You
                                  </span>
                                )}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                          {user.email}
                        </td>

                        <td className="whitespace-nowrap px-5 py-4">
                          <div className="flex flex-wrap gap-1">
                            {roleNames.length > 0 ? (
                              roleNames.map((role) => (
                                <span
                                  key={role}
                                  className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium capitalize text-blue-700"
                                >
                                  {role}
                                </span>
                              ))
                            ) : (
                              <span className="text-xs text-slate-400">
                                No role
                              </span>
                            )}
                          </div>
                        </td>

                        <td className="whitespace-nowrap px-5 py-4">
                          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${user.is_active ? "bg-green-50 text-green-700" : "bg-slate-100 text-slate-600"}`}>
                            {user.is_active ? "Active" : "Inactive"}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 text-slate-500">
                          #{user.id}
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-right">
                          <button
                            onClick={() => openEditModal(user)}
                            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-ink hover:border-quantum hover:text-quantum"
                          >
                            <Pencil size={14} />
                            Edit
                          </button>
                        </td>
                      </tr>
                    );
                  })}

                  {filteredUsers.length === 0 && (
                    <tr>
                      <td
                        colSpan="6"
                        className="p-10 text-center text-sm text-slate-500"
                      >
                        No matching users found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-col justify-between gap-3 border-t border-slate-100 p-5 sm:flex-row sm:items-center">
              <p className="text-xs text-slate-500">
                Page {pagination.current_page} of {pagination.last_page}
                {" · "}
                {pagination.total} total users
              </p>

              <div className="flex gap-2">
                <button
                  disabled={pagination.current_page <= 1 || loading}
                  onClick={() => loadData(pagination.current_page - 1)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>

                <button
                  disabled={
                    pagination.current_page >= pagination.last_page || loading
                  }
                  onClick={() => loadData(pagination.current_page + 1)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      <UserFormModal
        isOpen={modalOpen}
        onClose={closeModal}
        onSubmit={handleSubmit}
        roles={roles}
        selectedUser={selectedUser}
        saving={saving}
      />
    </div>
  );
}

export default UsersPage;
