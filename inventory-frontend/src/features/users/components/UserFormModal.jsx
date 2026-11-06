import { useState } from "react";
import { X, Eye, EyeOff } from "lucide-react";

function UserFormModal({
  isOpen,
  ...props
}) {
  if (!isOpen) return null;

  return (
    <UserFormModalContent
      key={props.selectedUser?.id ?? "new"}
      isOpen={isOpen}
      {...props}
    />
  );
}

function UserFormModalContent({
  isOpen,
  onClose,
  onSubmit,
  roles,
  selectedUser,
  saving,
}) {
  const [form, setForm] = useState({
    name: selectedUser?.name || "",
    email: selectedUser?.email || "",
    password: "",
    password_confirmation: "",
    role: selectedUser?.roles?.[0]?.name || "sales",
    is_active: selectedUser?.is_active ?? true,
  });

  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);

  const isEditing = Boolean(selectedUser);

  if (!isOpen) return null;

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!form.name.trim() || !form.email.trim()) {
      setError("Name and email are required.");
      return;
    }

    if (!isEditing && form.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (form.password && form.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (form.password !== form.password_confirmation) {
      setError("Passwords do not match.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      role: form.role,
      is_active: form.is_active,
    };

    if (form.password) {
      payload.password = form.password;
      payload.password_confirmation = form.password_confirmation;
    }

    try {
      await onSubmit(payload);
    } catch (submissionError) {
      const validationErrors = submissionError.response?.data?.errors;

      if (validationErrors) {
        setError(Object.values(validationErrors).flat().join(" "));
      } else {
        setError(
          submissionError.response?.data?.message ||
            "Unable to save this user.",
        );
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 p-5">
          <div>
            <h2 className="text-xl font-bold text-ink">
              {isEditing ? "Edit User" : "Create User"}
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {isEditing
                ? "Update user information and role."
                : "Create a new inventory system account."}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
            aria-label="Close form"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <div>
            <label className="mb-1 block text-sm font-medium text-ink">
              Full Name
            </label>

            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              required
              className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-quantum"
              placeholder="Enter full name"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-ink">
              Email Address
            </label>

            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              required
              className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-quantum"
              placeholder="Enter email address"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-ink">
              Assigned Role
            </label>

            <select
              name="role"
              value={form.role}
              onChange={handleChange}
              required
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-quantum"
            >
              {roles.map((role) => (
                <option key={role.id} value={role.name}>
                  {role.name.charAt(0).toUpperCase() + role.name.slice(1)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-ink">
              Password {isEditing && "(Optional)"}
            </label>

            <div className="relative">
            <input
              name="password"
              type={showPassword ? "text" : "password"}
              value={form.password}
              onChange={handleChange}
              required={!isEditing}
              minLength={8}
              autoComplete="new-password"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-quantum"
              placeholder={
                isEditing
                  ? "Leave blank to keep current password"
                  : "Create a password"
              }
            />
            <button type="button" onClick={() => setShowPassword(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" aria-label={showPassword ? "Hide password" : "Show password"}>
              {showPassword ? <EyeOff size={18}/> : <Eye size={18}/>}
            </button>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-ink">
              Confirm Password
            </label>

            <div className="relative">
            <input
              name="password_confirmation"
              type={showConfirmation ? "text" : "password"}
              value={form.password_confirmation}
              onChange={handleChange}
              required={Boolean(form.password)}
              minLength={8}
              autoComplete="new-password"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-quantum"
              placeholder="Confirm password"
            />
            <button type="button" onClick={() => setShowConfirmation(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" aria-label={showConfirmation ? "Hide confirmation" : "Show confirmation"}>
              {showConfirmation ? <EyeOff size={18}/> : <Eye size={18}/>}
            </button>
            </div>
          </div>

          {isEditing && (
            <label className="flex items-center gap-2 rounded-xl border border-slate-200 p-3 text-sm font-medium text-ink">
              <input type="checkbox" checked={form.is_active} onChange={e=>setForm(p=>({...p,is_active:e.target.checked}))} className="h-4 w-4 accent-quantum"/>
              Account active
            </label>
          )}

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving || roles.length === 0}
              className="rounded-xl bg-quantum px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {saving
                ? "Saving..."
                : isEditing
                  ? "Save Changes"
                  : "Create User"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default UserFormModal;
