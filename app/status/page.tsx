"use client";
import { useEffect, useState } from "react";
import Header from "@/components/Header";
import { transactionStore } from "@/lib/store";
import { Transaction, WashStatus } from "@/lib/types";
import { ChevronRight, Search } from "lucide-react";

const steps: WashStatus[] = ["diterima", "dicuci", "disetrika", "selesai", "diambil"];
const stepLabel: Record<WashStatus, string> = {
  diterima: "Diterima", dicuci: "Dicuci", disetrika: "Disetrika", selesai: "Selesai", diambil: "Diambil",
};
const stepColor: Record<WashStatus, string> = {
  diterima: "bg-yellow-500", dicuci: "bg-blue-500", disetrika: "bg-purple-500", selesai: "bg-green-500", diambil: "bg-gray-400",
};
const stepBg: Record<WashStatus, string> = {
  diterima: "bg-yellow-100 text-yellow-800 border-yellow-200",
  dicuci: "bg-blue-100 text-blue-800 border-blue-200",
  disetrika: "bg-purple-100 text-purple-800 border-purple-200",
  selesai: "bg-green-100 text-green-800 border-green-200",
  diambil: "bg-gray-100 text-gray-700 border-gray-200",
};

export default function StatusPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [search, setSearch] = useState("");

  useEffect(() => { setTransactions(transactionStore.getAll()); }, []);

  function updateStatus(id: string, newStatus: WashStatus) {
    const tx = transactions.find((t) => t.id === id)!;
    const updated = { ...tx, status: newStatus, ...(newStatus === "selesai" || newStatus === "diambil" ? { completedAt: new Date().toISOString().split("T")[0] } : {}) };
    transactionStore.update(updated);
    setTransactions(transactionStore.getAll());
  }

  const active = transactions.filter((t) => t.status !== "diambil");
  const filtered = active.filter(
    (t) => t.customerName.toLowerCase().includes(search.toLowerCase()) || t.id.includes(search)
  ).sort((a, b) => a.createdAt.localeCompare(b.createdAt));

  // Group by status for kanban
  const grouped = steps.slice(0, 4).reduce((acc, s) => {
    acc[s] = filtered.filter((t) => t.status === s);
    return acc;
  }, {} as Record<WashStatus, Transaction[]>);

  return (
    <div className="flex flex-col flex-1">
      <Header title="Status Cucian" subtitle="Pantau dan perbarui status cucian pelanggan" />
      <div className="p-6 space-y-5">
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari ID atau pelanggan..." className="pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-64" />
          </div>
          <span className="text-sm text-gray-500">{filtered.length} cucian aktif</span>
        </div>

        {/* Kanban Board */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {steps.slice(0, 4).map((status) => (
            <div key={status} className="bg-gray-100 rounded-xl p-3">
              <div className="flex items-center gap-2 mb-3">
                <div className={`w-3 h-3 rounded-full ${stepColor[status]}`} />
                <span className="font-semibold text-sm text-gray-700">{stepLabel[status]}</span>
                <span className="ml-auto bg-white text-gray-600 text-xs px-2 py-0.5 rounded-full font-medium">{grouped[status]?.length || 0}</span>
              </div>
              <div className="space-y-2 min-h-20">
                {(grouped[status] || []).map((t) => {
                  const currentIdx = steps.indexOf(t.status);
                  const canAdvance = currentIdx < steps.length - 1;
                  const nextStatus = canAdvance ? steps[currentIdx + 1] : null;
                  return (
                    <div key={t.id} className={`bg-white rounded-lg p-3 border ${stepBg[t.status]} shadow-sm`}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-mono text-xs text-blue-600 font-semibold">{t.id}</span>
                        <span className="text-xs text-gray-400">{t.createdAt}</span>
                      </div>
                      <p className="font-medium text-sm text-gray-800">{t.customerName}</p>
                      <p className="text-xs text-gray-500 mb-2">{t.items.map((i) => `${i.serviceName} (${i.weight}kg)`).join(", ")}</p>
                      <p className="text-xs text-gray-500 mb-3">Est: {t.estimatedDone}</p>
                      {nextStatus && (
                        <button onClick={() => updateStatus(t.id, nextStatus)}
                          className="w-full flex items-center justify-center gap-1 py-1.5 text-xs bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                          Lanjut ke {stepLabel[nextStatus]} <ChevronRight className="w-3 h-3" />
                        </button>
                      )}
                      {t.status === "selesai" && (
                        <button onClick={() => updateStatus(t.id, "diambil")}
                          className="w-full flex items-center justify-center gap-1 py-1.5 text-xs bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
                          Tandai Diambil <ChevronRight className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  );
                })}
                {(grouped[status] || []).length === 0 && (
                  <div className="text-center py-6 text-xs text-gray-400">Tidak ada cucian</div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Completed Table */}
        <div className="bg-white rounded-xl shadow-sm">
          <div className="px-6 py-4 border-b">
            <h2 className="font-semibold text-gray-800">Riwayat Sudah Diambil</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="text-left px-6 py-3">ID</th>
                  <th className="text-left px-6 py-3">Pelanggan</th>
                  <th className="text-left px-6 py-3">Layanan</th>
                  <th className="text-left px-6 py-3">Total</th>
                  <th className="text-left px-6 py-3">Tgl Selesai</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {transactions.filter((t) => t.status === "diambil").sort((a, b) => (b.completedAt || "").localeCompare(a.completedAt || "")).slice(0, 10).map((t) => (
                  <tr key={t.id} className="hover:bg-gray-50">
                    <td className="px-6 py-3 font-mono text-blue-600">{t.id}</td>
                    <td className="px-6 py-3 font-medium">{t.customerName}</td>
                    <td className="px-6 py-3 text-gray-600">{t.items.map((i) => i.serviceName).join(", ")}</td>
                    <td className="px-6 py-3 font-semibold">Rp {t.totalAmount.toLocaleString("id-ID")}</td>
                    <td className="px-6 py-3 text-gray-500">{t.completedAt || "-"}</td>
                  </tr>
                ))}
                {transactions.filter((t) => t.status === "diambil").length === 0 && (
                  <tr><td colSpan={5} className="px-6 py-8 text-center text-gray-400">Belum ada cucian yang diambil</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
