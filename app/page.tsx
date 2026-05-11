"use client";
import { useEffect, useState } from "react";
import Header from "@/components/Header";
import { customerStore, serviceStore, transactionStore } from "@/lib/store";
import { Transaction } from "@/lib/types";
import { Users, Shirt, ClipboardList, TrendingUp, Clock, CheckCircle, AlertCircle } from "lucide-react";

const statusLabel: Record<string, string> = {
  diterima: "Diterima",
  dicuci: "Dicuci",
  disetrika: "Disetrika",
  selesai: "Selesai",
  diambil: "Diambil",
};

const statusColor: Record<string, string> = {
  diterima: "bg-yellow-100 text-yellow-800",
  dicuci: "bg-blue-100 text-blue-800",
  disetrika: "bg-purple-100 text-purple-800",
  selesai: "bg-green-100 text-green-800",
  diambil: "bg-gray-100 text-gray-800",
};

export default function DashboardPage() {
  const [customers, setCustomers] = useState(0);
  const [services, setServices] = useState(0);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [revenue, setRevenue] = useState(0);

  useEffect(() => {
    const txs = transactionStore.getAll();
    setCustomers(customerStore.getAll().length);
    setServices(serviceStore.getAll().filter((s) => s.isActive).length);
    setTransactions(txs);
    setRevenue(txs.filter((t) => t.status === "diambil").reduce((s, t) => s + t.totalAmount, 0));
  }, []);

  const active = transactions.filter((t) => !["diambil"].includes(t.status)).length;
  const done = transactions.filter((t) => t.status === "selesai").length;
  const pending = transactions.filter((t) => t.status === "diterima").length;

  const recent = [...transactions].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5);

  const stats = [
    { label: "Total Pelanggan", value: customers, icon: Users, color: "bg-blue-500", light: "bg-blue-50 text-blue-600" },
    { label: "Layanan Aktif", value: services, icon: Shirt, color: "bg-purple-500", light: "bg-purple-50 text-purple-600" },
    { label: "Transaksi Aktif", value: active, icon: ClipboardList, color: "bg-orange-500", light: "bg-orange-50 text-orange-600" },
    { label: "Total Pendapatan", value: `Rp ${revenue.toLocaleString("id-ID")}`, icon: TrendingUp, color: "bg-green-500", light: "bg-green-50 text-green-600" },
  ];

  return (
    <div className="flex flex-col flex-1">
      <Header title="Dashboard" subtitle="Selamat datang di LaundryAja" />
      <div className="p-6 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map(({ label, value, icon: Icon, color, light }) => (
            <div key={label} className="bg-white rounded-xl shadow-sm p-5 flex items-center gap-4">
              <div className={`${light} p-3 rounded-xl`}>
                <Icon className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm text-gray-500">{label}</p>
                <p className="text-xl font-bold text-gray-800">{value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Status Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-xl shadow-sm p-5 flex items-center gap-4">
            <div className="bg-yellow-50 p-3 rounded-xl"><AlertCircle className="w-6 h-6 text-yellow-600" /></div>
            <div>
              <p className="text-sm text-gray-500">Menunggu Diproses</p>
              <p className="text-2xl font-bold text-gray-800">{pending}</p>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-5 flex items-center gap-4">
            <div className="bg-blue-50 p-3 rounded-xl"><Clock className="w-6 h-6 text-blue-600" /></div>
            <div>
              <p className="text-sm text-gray-500">Sedang Diproses</p>
              <p className="text-2xl font-bold text-gray-800">{active - pending}</p>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-5 flex items-center gap-4">
            <div className="bg-green-50 p-3 rounded-xl"><CheckCircle className="w-6 h-6 text-green-600" /></div>
            <div>
              <p className="text-sm text-gray-500">Selesai (Belum Diambil)</p>
              <p className="text-2xl font-bold text-gray-800">{done}</p>
            </div>
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="bg-white rounded-xl shadow-sm">
          <div className="px-6 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-800">Transaksi Terbaru</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="text-left px-6 py-3">ID</th>
                  <th className="text-left px-6 py-3">Pelanggan</th>
                  <th className="text-left px-6 py-3">Total</th>
                  <th className="text-left px-6 py-3">Status</th>
                  <th className="text-left px-6 py-3">Tanggal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {recent.map((t) => (
                  <tr key={t.id} className="hover:bg-gray-50">
                    <td className="px-6 py-3 font-mono text-blue-600">{t.id}</td>
                    <td className="px-6 py-3 font-medium">{t.customerName}</td>
                    <td className="px-6 py-3">Rp {t.totalAmount.toLocaleString("id-ID")}</td>
                    <td className="px-6 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColor[t.status]}`}>
                        {statusLabel[t.status]}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-gray-500">{t.createdAt}</td>
                  </tr>
                ))}
                {recent.length === 0 && (
                  <tr><td colSpan={5} className="px-6 py-8 text-center text-gray-400">Belum ada transaksi</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
