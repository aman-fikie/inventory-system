export default function CustomerForm({
  mode = "create",
  initialData = {},
  onSubmit,
  loading,
}) {
  const handleSubmit = (event) => {
    event.preventDefault();

    const form = new FormData(event.currentTarget);

    onSubmit({
      name: form.get("name")?.trim(),
      phone: form.get("phone")?.trim(),
      email: form.get("email")?.trim() || null,
      address: form.get("address")?.trim() || null,
      is_active: form.get("is_active") === "on",
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-2xl border border-blue-100 bg-white p-6 shadow-sm"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium text-ink">
          Full name
          <input
            name="name"
            defaultValue={initialData.name || ""}
            required
            className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-quantum"
          />
        </label>

        <label className="text-sm font-medium text-ink">
          Phone
          <input
            name="phone"
            defaultValue={initialData.phone || ""}
            required
            className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-quantum"
          />
        </label>

        <label className="text-sm font-medium text-ink">
          Email
          <input
            name="email"
            type="email"
            defaultValue={initialData.email || ""}
            className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-quantum"
          />
        </label>

        <label className="flex items-center gap-2 pt-8 text-sm font-medium text-ink">
          <input
            name="is_active"
            type="checkbox"
            defaultChecked={initialData.is_active ?? true}
            className="h-4 w-4 accent-quantum"
          />
          Active customer
        </label>
      </div>

      <label className="block text-sm font-medium text-ink">
        Address
        <textarea
          name="address"
          defaultValue={initialData.address || ""}
          rows={3}
          className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-quantum"
        />
      </label>

      <button
        type="submit"
        disabled={loading}
        className="rounded-xl bg-quantum px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
      >
        {loading
          ? "Saving..."
          : mode === "edit"
            ? "Update customer"
            : "Create customer"}
      </button>
    </form>
  );
}
