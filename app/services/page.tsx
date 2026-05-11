"use client";
import { useEffect, useState } from "react";
import Header from "@/components/Header";
import { serviceStore, generateId } from "@/lib/store";
import { Service, ServiceCategory } from "@/lib/types";
import { Plus, Pencil, Trash2, X } from "lucide-react";

const categoryLabel: Record<ServiceCategory, string> = {
  cuci_kering: "Cuci Kering",
  cuci_setrika: "Cuci + Setrika",
  setrika: "Setrika",
  dry_clean: "Dry Clean",
  express: "Express",
};

const emptyForm = { name: "", category: "cuci_setrika" as ServiceCategory, pricePerKg: 0, estimatedDays: 1, description: "", isActive: true };

export default function ServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<Service | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  useEffect(() => { setServices(serviceStore.getAll()); }, []);

  function openAdd() { setEditing(null); setForm(emptyForm); setModal(true); }
  function openEdit(s: Service) {
    setEditing(s);
    setForm({ name: s.name, category: s.category, pricePerKg: s.pricePerKg, estimatedDays: s.estimatedDays, description: s.description || "", isActive: s.isActive });
    setModal(true);
  }

  function handleSave() {
    if (!form.name || form.pricePerKg <= 0) return alert("Nama dan harga wajib diisi.");
    if (editing) {
      serviceStore.update({ ...editing, ...form });
    } else {
      const all = serviceStore.getAll();
      serviceStore.add({ id: generateId("S", all), ...form });
    }
    setServices(serviceStore.getAll());
    setModal(false);
  }

  function handleDelete(id: string) {
    serviceStore.delete(id);
    setServices(serviceStore.getAll());
    setDeleteId(null);
  }

  return (
    <div className="flex flex-col flex-1">
      <Header title="Data Layanan" subtitle="Kelola layanan dan harga laundry" />
      <div className="p-6 space-y-4">
        <div className="flex justify-end">
          <button onClick={openAdd} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700 transition-colors">
            <Plus className="w-4 h-4" /> Tambah Layanan
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {services.map((s) => (
            <div key={s.id} className="bg-white rounded-xl shadow-sm p-5 border border-gray-100">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-gray-800">{s.name}</h3>
                  <span className="text-xs text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">{categoryLabel[s.category]}</span>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full font-medium ${s.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                  {s.isActive ? "Aktif" : "Nonaktif"}
                </span>
              </div>
              {s.description && <p className="text-sm text-gray-500 mb-3">{s.description}</p>}
              <div className="flex items-center justify-between text-sm">
                <div>
                  <p className="text-gray-500">Harga/kg</p>
                  <p className="font-bold text-gray-800">Rp {s.pricePerKg.toLocaleString("id-ID")}</p>
                </div>
                <div className="text-right">
                  <p className="text-gray-500">Estimasi</p>
                  <p className="font-bold text-gray-800">{s.estimatedDays} hari</p>
                </div>
              </div>
              <div className="flex gap-2 mt-4 pt-4 border-t border-gray-100">
                <button onClick={() => openEdit(s)} className="flex-1 flex items-center justify-center gap-1 py-1.5 text-sm border border-blue-200 text-blue-600 rounded-lg hover:bg-blue-50">
                  <Pencil className="w-3.5 h-3.5" /> Edit
                </button>
                <button onClick={() => setDeleteId(s.id)} className="flex-1 flex items-center justify-center gap-1 py-1.5 text-sm border border-red-200 text-red-600 rounded-lg hover:bg-red-50">
                  <Trash2 className="w-3.5 h-3.5" /> Hapus
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {modal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
            <div className="flex items-center justify-between px-6 py-4 border-b">
              <h2 className="font-semibold text-gray-800">{editing ? "Edit Layanan" : "Tambah Layanan"}</h2>
              <button onClick={() => setModal(false)}><X className="w-5 h-5 text-gray-500" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nama Layanan *</label>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Kategori</label>
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as ServiceCategory })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                  {Object.entries(categoryLabel).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Harga/kg (Rp) *</label>
                  <input type="number" min={0} value={form.pricePerKg} onChange={(e) => setForm({ ...form, pricePerKg: Number(e.target.value) })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Estimasi (hari)</label>
                  <input type="number" min={1} value={form.estimatedDays} onChange={(e) => setForm({ ...form, estimatedDays: Number(e.target.value) })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Deskripsi</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="isActive" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} className="w-4 h-4 accent-blue-600" />
                <label htmlFor="isActive" className="text-sm text-gray-700">Layanan Aktif</label>
              </div>
            </div>
            <div className="flex justify-end gap-3 px-6 py-4 border-t">
              <button onClick={() => setModal(false)} className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50">Batal</button>
              <button onClick={handleSave} className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700">Simpan</button>
            </div>
          </div>
        </div>
      )}

      {deleteId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6 text-center">
            <Trash2 className="w-12 h-12 text-red-500 mx-auto mb-3" />
            <h3 className="font-semibold text-gray-800 mb-2">Hapus Layanan?</h3>
            <p className="text-sm text-gray-500 mb-6">Data layanan akan dihapus permanen.</p>
            <div className="flex gap-3 justify-center">
              <button onClick={() => setDeleteId(null)} className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50">Batal</button>
              <button onClick={() => handleDelete(deleteId)} className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700">Hapus</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
