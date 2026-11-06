import { useCallback, useEffect, useState } from "react";
import { Store, Plus, RefreshCw, Monitor, CheckCircle2, XCircle } from "lucide-react";
import storeService from "../storeService";
import usePermission from "../../../hooks/usePermission";

const fieldClass = "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-quantum focus:ring-4 focus:ring-blue-100";

export default function StoresPage() {
  const { can } = usePermission();
  const [stores, setStores] = useState([]);
  const [registers, setRegisters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingStore, setSavingStore] = useState(false);
  const [savingRegister, setSavingRegister] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [storeForm, setStoreForm] = useState({ name: "", code: "", phone: "", email: "", address: "", is_active: true });
  const [registerForm, setRegisterForm] = useState({ store_id: "", name: "", code: "", is_active: true });

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const [storeRows, registerRows] = await Promise.all([
        storeService.getStores(), storeService.getRegisters(),
      ]);
      setStores(storeRows); setRegisters(registerRows);
    } catch (e) {
      setError(e.response?.data?.message || "Unable to load stores and registers.");
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const submitStore = async (event) => {
    event.preventDefault(); setSavingStore(true); setError(""); setSuccess("");
    try {
      await storeService.createStore({ ...storeForm, name: storeForm.name.trim(), code: storeForm.code.trim() });
      setStoreForm({ name: "", code: "", phone: "", email: "", address: "", is_active: true });
      setSuccess("Store created successfully."); await load();
    } catch (e) {
      setError(Object.values(e.response?.data?.errors || {}).flat().join(" ") || e.response?.data?.message || "Unable to create store.");
    } finally { setSavingStore(false); }
  };

  const submitRegister = async (event) => {
    event.preventDefault(); setSavingRegister(true); setError(""); setSuccess("");
    try {
      await storeService.createRegister({ ...registerForm, store_id: Number(registerForm.store_id), name: registerForm.name.trim(), code: registerForm.code.trim() });
      setRegisterForm({ store_id: "", name: "", code: "", is_active: true });
      setSuccess("POS register created successfully."); await load();
    } catch (e) {
      setError(Object.values(e.response?.data?.errors || {}).flat().join(" ") || e.response?.data?.message || "Unable to create register.");
    } finally { setSavingRegister(false); }
  };

  const toggleStore = async (store) => {
    setError(""); setSuccess("");
    try {
      await storeService.updateStore(store.id, { is_active: !store.is_active });
      setSuccess(`Store ${store.is_active ? "deactivated" : "activated"} successfully.`); await load();
    } catch (e) { setError(e.response?.data?.message || "Unable to update store."); }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-quantum">Business locations</p>
          <h1 className="mt-1 text-2xl font-bold text-ink">Stores & Registers</h1>
          <p className="mt-1 text-sm text-slate-500">Create your own stores and POS registers. Stock locations are managed separately under Inventory.</p>
        </div>
        <button onClick={load} disabled={loading} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium">
          <RefreshCw size={15} className={loading ? "animate-spin" : ""}/> Refresh
        </button>
      </div>

      {error && <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
      {success && <div className="rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700">{success}</div>}

      {can("create stores") && (
      <div className="grid gap-5 xl:grid-cols-2">
        <form onSubmit={submitStore} className="space-y-4 rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2"><Store className="text-quantum"/><h2 className="font-semibold text-ink">Create Store</h2></div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-sm font-medium">Store name *<input className={fieldClass} required maxLength={120} value={storeForm.name} onChange={e=>setStoreForm(p=>({...p,name:e.target.value}))} placeholder="e.g. Bahir Dar Branch"/></label>
            <label className="text-sm font-medium">Store code *<input className={fieldClass} required maxLength={30} value={storeForm.code} onChange={e=>setStoreForm(p=>({...p,code:e.target.value}))} placeholder="e.g. BD-001"/></label>
            <label className="text-sm font-medium">Phone<input className={fieldClass} value={storeForm.phone} onChange={e=>setStoreForm(p=>({...p,phone:e.target.value}))}/></label>
            <label className="text-sm font-medium">Email<input type="email" className={fieldClass} value={storeForm.email} onChange={e=>setStoreForm(p=>({...p,email:e.target.value}))}/></label>
            <label className="text-sm font-medium sm:col-span-2">Address<textarea rows="2" className={fieldClass} value={storeForm.address} onChange={e=>setStoreForm(p=>({...p,address:e.target.value}))}/></label>
          </div>
          <button disabled={savingStore} className="inline-flex items-center gap-2 rounded-xl bg-quantum px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"><Plus size={16}/>{savingStore ? "Creating..." : "Create Store"}</button>
        </form>

        <form onSubmit={submitRegister} className="space-y-4 rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2"><Monitor className="text-quantum"/><h2 className="font-semibold text-ink">Create POS Register</h2></div>
          <label className="block text-sm font-medium">Store *<select className={fieldClass} required value={registerForm.store_id} onChange={e=>setRegisterForm(p=>({...p,store_id:e.target.value}))}><option value="">Select a store</option>{stores.filter(s=>s.is_active).map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-sm font-medium">Register name *<input className={fieldClass} required value={registerForm.name} onChange={e=>setRegisterForm(p=>({...p,name:e.target.value}))} placeholder="e.g. Front Counter"/></label>
            <label className="text-sm font-medium">Register code *<input className={fieldClass} required value={registerForm.code} onChange={e=>setRegisterForm(p=>({...p,code:e.target.value}))} placeholder="e.g. REG-001"/></label>
          </div>
          <button disabled={savingRegister || !stores.some(s=>s.is_active)} className="inline-flex items-center gap-2 rounded-xl bg-quantum px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"><Plus size={16}/>{savingRegister ? "Creating..." : "Create Register"}</button>
          {!stores.length && <p className="text-xs text-amber-700">Create a store first, then create its POS register.</p>}
        </form>
      </div>
      )}

      <section className="overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-4"><h2 className="font-semibold text-ink">Your Stores</h2></div>
        {loading ? <p className="p-8 text-sm text-slate-500">Loading...</p> : (
          <div className="overflow-x-auto"><table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="px-5 py-3">Store</th><th className="px-5 py-3">Code</th><th className="px-5 py-3">Stock locations</th><th className="px-5 py-3">Registers</th><th className="px-5 py-3">Status</th><th className="px-5 py-3 text-right">Action</th></tr></thead>
            <tbody className="divide-y divide-slate-100">{stores.map(store=><tr key={store.id}>
              <td className="px-5 py-4 font-medium text-ink">{store.name}<div className="text-xs text-slate-500">{store.address || "No address"}</div></td>
              <td className="px-5 py-4">{store.code}</td>
              <td className="px-5 py-4">{store.stock_locations?.length ?? 0}</td>
              <td className="px-5 py-4">{registers.filter(r=>Number(r.store_id)===Number(store.id)).length}</td>
              <td className="px-5 py-4">{store.is_active ? <span className="inline-flex items-center gap-1 text-green-700"><CheckCircle2 size={14}/>Active</span> : <span className="inline-flex items-center gap-1 text-slate-500"><XCircle size={14}/>Inactive</span>}</td>
              <td className="px-5 py-4 text-right">{can("update stores") && <button onClick={()=>toggleStore(store)} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium">{store.is_active ? "Deactivate" : "Activate"}</button>}</td>
            </tr>)}
            {!stores.length && <tr><td colSpan="6" className="p-8 text-center text-slate-500">No stores yet. Create your first store above.</td></tr>}</tbody>
          </table></div>
        )}
      </section>
    </div>
  );
}
