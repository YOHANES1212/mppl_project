"use client";
import { useEffect, useState, useMemo } from "react";
import Header from "@/components/Header";
import { transactionStore } from "@/lib/store";
import { Transaction } from "@/lib/types";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, Legend } from "recharts";
import { TrendingUp, ClipboardList, Users, Download } from "lucide-react";

const COLORS = ["#3b82f6", "#8b5cf6", "#10b981", "#f59e0b", "#ef4444"];

function formatRp(v: number) { return `Rp ${v.toLocaleString("id-ID")}`; }

export default function ReportsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [period, setPeriod] = useState<"week" | "month" | "year">("month");
  const [selectedMonth, setSelectedMonth] = useState(() => new Date().toISOString().slice(0, 7));

  useEffect(() => { setTransactions(transactionStore.getAll()); }, []);

  const completed = transactions.filter((t) => t.status === "diambil");

  // Revenue by day/month
  const revenueData = useMemo(() => {
    if (period === "month") {
      const days: Record<string, number> = {};
      completed.filter((t) => t.createdAt.startsWith(selectedMonth)).forEach((t) => {
        const day = t.createdAt.slice(8, 10);
        days[day] = (days[day] || 0) + t.totalAmount;
      });
      return Object.entries(days).sort(([a], [b]) => a.localeCompare(b)).map(([day, total]) => ({ label: `${day}`, total }));
    }
    if (period === "year") {
      const months: Record<string, number> = {};
      const year = selectedMonth.slice(0, 4);
      completed.filter((t) => t.createdAt.startsWith(year)).forEach((t) => {
        const m = t.createdAt.slice(0, 7);
        months[m] = (months[m] || 0) + t.totalAmount;
      });
      return Object.entries(months).sort(([a], [b]) => a.localeCompare(b)).map(([m, total]) => ({ label: m.slice(5), total }));
    }
    // week
    const week: Record<string, number> = {};
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now); d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      week[key] = 0;
    }
    completed.forEach((t) => { if (week[t.createdAt] !== undefined) week[t.createdAt] += t.totalAmount; });
    return Object.entries(week).map(([date, total]) => ({ label: date.slice(5), total }));
  }, [completed, period, selectedMonth]);

  // Service distribution
  const serviceData = useMemo(() => {
    const map: Record<string, number> = {};
    transactions.forEach((t) => t.items.forEach((i) => { map[i.serviceName] = (map[i.serviceName] || 0) + i.subtotal; }));
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [transactions]);

  // Summary stats
  const totalRevenue = completed.reduce((s, t) => s + t.totalAmount, 0);
  const monthRevenue = completed.filter((t) => t.createdAt.startsWith(selectedMonth)).reduce((s, t) => s + t.totalAmount, 0);
  const uniqueCustomers = new Set(completed.map((t) => t.customerId)).size;
  const avgOrder = completed.length ? Math.round(totalRevenue / completed.length) : 0;

  // Transaction list for selected month
  const monthTx = transactions.filter((t) => t.createdAt.startsWith(selectedMonth)).sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  function exportCSV() {
    const rows = [
      ["ID", "Pelanggan", "Telepon", "Layanan", "Total", "Status", "Tgl Masuk", "Est. Selesai"],
      ...monthTx.map((t) => [t.id, t.customerName, t.customerPhone, t.items.map((i) => i.serviceName).join("; "), t.totalAmount, t.status, t.createdAt, t.estimatedDone]),
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `laporan-${selectedMonth}.csv`; a.click();
    URL.revokeObjectURL(url);
  }

  const statusColor: Record<string, string> = {
    diterima: "bg-yellow-100 text-yellow-800", dicuci: "bg-blue-100 text-blue-800",
    disetrika: "bg-purple-100 text-purple-800", selesai: "bg-green-100 text-green-800", diambil: "bg-gray-100 text-gray-700",
  };
  const statusLabel: Record<string, string> = {
    diterima: "Diterima", dicuci: "Dicuci", disetrika: "Disetrika", selesai: "Selesai", diambil: "Diambil",
  };

  return (
    <div className="flex flex-col flex-1">
      <Header title="Laporan" subtitle="Laporan transaksi dan pendapatan laundry" />
      <div className="p-6 space-y-6">
        {/* Controls */}
        <div className="flex flex-wrap items-center gap-3 justify-between">
          <div className="flex gap-2">
            {(["week", "month", "year"] as const).map((p) => (
              <button key={p} onClick={() => setPeriod(p)} className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${period === p ? "bg-blue-600 text-white" : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"}`}>
                {p === "week" ? "Minggu Ini" : p === "month" ? "Bulanan" : "Tahunan"}
              </button>
            ))}
          </div>
          <div className="flex gap-3 items-center">
            <input type="month" value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)} className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            <button onClick={exportCSV} className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-green-700">
              <Download className="w-4 h-4" /> Export CSV
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Total Pendapatan", value: formatRp(totalRevenue), icon: TrendingUp, color: "bg-green-50 text-green-600" },
            { label: `Pendapatan ${selectedMonth}`, value: formatRp(monthRevenue), icon: TrendingUp, color: "bg-blue-50 text-blue-600" },
            { label: "Total Transaksi Selesai", value: completed.length, icon: ClipboardList, color: "bg-purple-50 text-purple-600" },
            { label: "Pelanggan Dilayani", value: uniqueCustomers, icon: Users, color: "bg-orange-50 text-orange-600" },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="bg-white rounded-xl shadow-sm p-5 flex items-center gap-4">
              <div className={`${color} p-3 rounded-xl`}><Icon className="w-6 h-6" /></div>
              <div>
                <p className="text-xs text-gray-500">{label}</p>
                <p className="text-lg font-bold text-gray-800">{value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 bg-white rounded-xl shadow-sm p-5">
            <h3 className="font-semibold text-gray-800 mb-4">Grafik Pendapatan</h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
                <Tooltip formatter={(v) => formatRp(Number(v))} />
                <Bar dataKey="total" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Pendapatan" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-5">
            <h3 className="font-semibold text-gray-800 mb-4">Distribusi Layanan</h3>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={serviceData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70} label={({ name, percent }) => `${((percent ?? 0) * 100).toFixed(0)}%`}>
                  {serviceData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
                <Tooltip formatter={(v) => formatRp(Number(v))} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Transaction Table */}
        <div className="bg-white rounded-xl shadow-sm">
          <div className="px-6 py-4 border-b flex items-center justify-between">
            <h3 className="font-semibold text-gray-800">Transaksi Bulan {selectedMonth}</h3>
            <span className="text-sm text-gray-500">{monthTx.length} transaksi</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="text-left px-6 py-3">ID</th>
                  <th className="text-left px-6 py-3">Pelanggan</th>
                  <th className="text-left px-6 py-3">Layanan</th>
                  <th className="text-left px-6 py-3">Total</th>
                  <th className="text-left px-6 py-3">Status</th>
                  <th className="text-left px-6 py-3">Tanggal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {monthTx.map((t) => (
                  <tr key={t.id} className="hover:bg-gray-50">
                    <td className="px-6 py-3 font-mono text-blue-600">{t.id}</td>
                    <td className="px-6 py-3 font-medium">{t.customerName}</td>
                    <td className="px-6 py-3 text-gray-600">{t.items.map((i) => i.serviceName).join(", ")}</td>
                    <td className="px-6 py-3 font-semibold">Rp {t.totalAmount.toLocaleString("id-ID")}</td>
                    <td className="px-6 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColor[t.status]}`}>{statusLabel[t.status]}</span>
                    </td>
                    <td className="px-6 py-3 text-gray-500">{t.createdAt}</td>
                  </tr>
                ))}
                {monthTx.length === 0 && (
                  <tr><td colSpan={6} className="px-6 py-10 text-center text-gray-400">Tidak ada transaksi pada periode ini</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
