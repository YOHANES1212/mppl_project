"use client";
import { useEffect, useState } from "react";
import Header from "@/components/Header";
import { customerStore, serviceStore, transactionStore, generateId } from "@/lib/store";
import { Customer, Service, Transaction, TransactionItem, WashStatus } from "@/lib/types";
import { Plus, Trash2, X, Eye, Search } from "lucide-react";
import { addDays, format } from "date-fns";

const statusLabel: Record<WashStatus, string> = {
  diterima: "Diterima", dicuci: "Dicuci", disetrika: "Disetrika", selesai: "Selesai", diambil: "Diambil",
};
const statusColor: Record<WashStatus, string> = {
  diterima: "bg-yellow-100 text-yellow-800", dicuci: "bg-blue-100 text-blue-800",
  disetrika: "bg-purple-100 text-purple-800", selesai: "bg-green-100 text-green-800", diambil: "bg-gray-100 text-gray-700",
};

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<WashStatus | "">("");
  const [modal, setModal] = useState(false);
  const [detail, setDetail] = useState<Transaction | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // Form state
  const [custId, setCustId] = useState("");
  const [items, setItems] = useState<TransactionItem[]>([]);
  const [notes, setNotes] = useState("");
  const [selService, setSelService] = useState("");
  const [selWeight, setSelWeight] = useState(1);

  useEffect(() => {
    setTransactions(transactionStore.getAll());
    setCustomers(customerStore.getAll());
    setServices(serviceStore.getAll().filter((s) => s.isActive));
  }, []);

  const filtered = transactions.filter((t) => {
    const matchSearch = t.customerName.toLowerCase().includes(search.toLowerCase()) || t.id.includes(search);
    const matchStatus = filterStatus ? t.status === filterStatus : true;
    return matchSearch && matchStatus;
  }).sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  function addItem() {
    const svc = services.find((s) => s.id === selService);
    if (!svc || selWeight <= 0) return;
    const existing = items.findIndex((i) => i.serviceId === svc.id);
    if (existing >= 0) {
      const updated = [...items];
      updated[existing].weight += selWeight;
      updated[existing].subtotal = updated[existing].weight * svc.pricePerKg;
      setItems(updated);
    } else {
      setItems([...items, { serviceId: svc.id, serviceName: svc.name, weight: selWeight, pricePerKg: svc.pricePerKg, subtotal: selWeight * svc.pricePerKg }]);
    }
  }

  function removeItem(idx: number) { setItems(items.filter((_, i) => i !== idx)); }

  function handleSave() {
    if (!custId || items.length === 0) return alert("Pilih pelanggan dan tambahkan minimal 1 layanan.");
    const cust = customers.find((c) => c.id === custId)!;
    const maxEst = Math.max(...items.map((i) => services.find((s) => s.id === i.serviceId)?.estimatedDays || 1));
    const total = items.reduce((s, i) => s + i.subtotal, 0);
    const all = transactionStore.getAll();
    transactionStore.add({
      id: generateId("T", all),
      customerId: cust.id,
      customerName: cust.name,
      customerPhone: cust.phone,
      items,
      totalAmount: total,
      status: "diterima",
      notes,
      createdAt: format(new Date(), "yyyy-MM-dd"),
      estimatedDone: format(addDays(new Date(), maxEst), "yyyy-MM-dd"),
    });
    setTransactions(transactionStore.getAll());
    setModal(false);
    setCustId(""); setItems([]); setNotes("");
  }

  function handleDelete(id: string) {
    transactionStore.delete(id);
    setTransactions(transactionStore.getAll());
    setDeleteId(null);
  }

  const total = items.reduce((s, i) => s + i.subtotal, 0);

  return (
    <div className="flex flex-col flex-1">
      <Header title="Transaksi" subtitle="Kelola transaksi laundry" />
      <div className="p-6 space-y-4">
        <div className="flex flex-wrap items-center gap-3 justify-between">
          <div className="flex gap-3 flex-wrap">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari ID atau pelanggan..." className="pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-56" />
            </div>
            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value as WashStatus | "")} className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="">Semua Status</option>
              {Object.entries(statusLabel).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
          <button onClick={() => { setModal(true); setCustId(""); setItems([]); setNotes(""); }} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700">
            <Plus className="w-4 h-4" /> Transaksi Baru
          </button>
        </div>

        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="text-left px-6 py-3">ID</th>
                <th className="text-left px-6 py-3">Pelanggan</th>
                <th className="text-left px-6 py-3">Layanan</th>
                <th className="text-left px-6 py-3">Total</th>
                <th className="text-left px-6 py-3">Status</th>
                <th className="text-left px-6 py-3">Tgl Masuk</th>
                <th className="text-left px-6 py-3">Est. Selesai</th>
                <th className="text-left px-6 py-3">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((t) => (
                <tr key={t.id} className="hover:bg-gray-50">
                  <td className="px-6 py-3 font-mono text-blue-600">{t.id}</td>
                  <td className="px-6 py-3 font-medium">{t.customerName}</td>
                  <td className="px-6 py-3 text-gray-600">{t.items.map((i) => i.serviceName).join(", ")}</td>
                  <td className="px-6 py-3 font-semibold">Rp {t.totalAmount.toLocaleString("id-ID")}</td>
                  <td className="px-6 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColor[t.status]}`}>{statusLabel[t.status]}</span>
                  </td>
                  <td className="px-6 py-3 text-gray-500">{t.createdAt}</td>
                  <td className="px-6 py-3 text-gray-500">{t.estimatedDone}</td>
                  <td className="px-6 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => setDetail(t)} className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-600"><Eye className="w-4 h-4" /></button>
                      <button onClick={() => setDeleteId(t.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-red-600"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={8} className="px-6 py-10 text-center text-gray-400">Tidak ada transaksi</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* New Transaction Modal */}
      {modal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b sticky top-0 bg-white">
              <h2 className="font-semibold text-gray-800">Transaksi Baru</h2>
              <button onClick={() => setModal(false)}><X className="w-5 h-5 text-gray-500" /></button>
            </div>
            <div className="p-6 space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Pelanggan *</label>
                <select value={custId} onChange={(e) => setCustId(e.target.value)} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="">-- Pilih Pelanggan --</option>
                  {customers.filter((c) => c.status === "active").map((c) => (
                    <option key={c.id} value={c.id}>{c.name} - {c.phone}</option>
                  ))}
                </select>
              </div>

              <div className="border border-gray-200 rounded-lg p-4 space-y-3">
                <p className="text-sm font-medium text-gray-700">Tambah Layanan</p>
                <div className="flex gap-3 flex-wrap">
                  <select value={selService} onChange={(e) => setSelService(e.target.value)} className="flex-1 min-w-40 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                    <option value="">-- Pilih Layanan --</option>
                    {services.map((s) => <option key={s.id} value={s.id}>{s.name} - Rp {s.pricePerKg.toLocaleString("id-ID")}/kg</option>)}
                  </select>
                  <input type="number" min={0.1} step={0.1} value={selWeight} onChange={(e) => setSelWeight(Number(e.target.value))} placeholder="Berat (kg)" className="w-32 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  <button onClick={addItem} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700">Tambah</button>
                </div>

                {items.length > 0 && (
                  <table className="w-full text-sm mt-2">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="text-left px-3 py-2">Layanan</th>
                        <th className="text-left px-3 py-2">Berat</th>
                        <th className="text-left px-3 py-2">Harga/kg</th>
                        <th className="text-left px-3 py-2">Subtotal</th>
                        <th className="px-3 py-2"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {items.map((item, idx) => (
                        <tr key={idx}>
                          <td className="px-3 py-2">{item.serviceName}</td>
                          <td className="px-3 py-2">{item.weight} kg</td>
                          <td className="px-3 py-2">Rp {item.pricePerKg.toLocaleString("id-ID")}</td>
                          <td className="px-3 py-2 font-semibold">Rp {item.subtotal.toLocaleString("id-ID")}</td>
                          <td className="px-3 py-2"><button onClick={() => removeItem(idx)} className="text-red-500 hover:text-red-700"><X className="w-4 h-4" /></button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}

                {items.length > 0 && (
                  <div className="flex justify-end pt-2 border-t">
                    <p className="font-bold text-gray-800">Total: Rp {total.toLocaleString("id-ID")}</p>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Catatan</label>
                <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} placeholder="Catatan tambahan (opsional)"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
            </div>
            <div className="flex justify-end gap-3 px-6 py-4 border-t sticky bottom-0 bg-white">
              <button onClick={() => setModal(false)} className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50">Batal</button>
              <button onClick={handleSave} className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700">Simpan Transaksi</button>
            </div>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {detail && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
            <div className="flex items-center justify-between px-6 py-4 border-b">
              <h2 className="font-semibold text-gray-800">Detail Transaksi {detail.id}</h2>
              <button onClick={() => setDetail(null)}><X className="w-5 h-5 text-gray-500" /></button>
            </div>
            <div className="p-6 space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div><p className="text-gray-500">Pelanggan</p><p className="font-medium">{detail.customerName}</p></div>
                <div><p className="text-gray-500">Telepon</p><p className="font-medium">{detail.customerPhone}</p></div>
                <div><p className="text-gray-500">Tgl Masuk</p><p className="font-medium">{detail.createdAt}</p></div>
                <div><p className="text-gray-500">Est. Selesai</p><p className="font-medium">{detail.estimatedDone}</p></div>
                <div><p className="text-gray-500">Status</p>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColor[detail.status]}`}>{statusLabel[detail.status]}</span>
                </div>
                {detail.completedAt && <div><p className="text-gray-500">Selesai</p><p className="font-medium">{detail.completedAt}</p></div>}
              </div>
              {detail.notes && <div className="bg-gray-50 rounded-lg p-3"><p className="text-gray-500 text-xs mb-1">Catatan</p><p>{detail.notes}</p></div>}
              <table className="w-full">
                <thead className="bg-gray-50"><tr>
                  <th className="text-left px-3 py-2 text-xs">Layanan</th>
                  <th className="text-left px-3 py-2 text-xs">Berat</th>
                  <th className="text-right px-3 py-2 text-xs">Subtotal</th>
                </tr></thead>
                <tbody className="divide-y divide-gray-100">
                  {detail.items.map((i, idx) => (
                    <tr key={idx}>
                      <td className="px-3 py-2">{i.serviceName}</td>
                      <td className="px-3 py-2">{i.weight} kg</td>
                      <td className="px-3 py-2 text-right">Rp {i.subtotal.toLocaleString("id-ID")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="flex justify-between font-bold border-t pt-3">
                <span>Total</span>
                <span>Rp {detail.totalAmount.toLocaleString("id-ID")}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {deleteId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6 text-center">
            <Trash2 className="w-12 h-12 text-red-500 mx-auto mb-3" />
            <h3 className="font-semibold text-gray-800 mb-2">Hapus Transaksi?</h3>
            <p className="text-sm text-gray-500 mb-6">Data transaksi akan dihapus permanen.</p>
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
