"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Shirt,
  ClipboardList,
  RefreshCw,
  BarChart2,
  WashingMachine,
} from "lucide-react";

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/customers", label: "Pelanggan", icon: Users },
  { href: "/services", label: "Layanan", icon: Shirt },
  { href: "/transactions", label: "Transaksi", icon: ClipboardList },
  { href: "/status", label: "Status Cucian", icon: RefreshCw },
  { href: "/reports", label: "Laporan", icon: BarChart2 },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 min-h-screen bg-blue-900 text-white flex flex-col">
      <div className="flex items-center gap-3 px-6 py-5 border-b border-blue-800">
        <WashingMachine className="w-8 h-8 text-blue-300" />
        <div>
          <p className="font-bold text-lg leading-tight">LaundryAja</p>
          <p className="text-xs text-blue-300">Sistem Manajemen</p>
        </div>
      </div>
      <nav className="flex-1 py-4">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-6 py-3 text-sm transition-colors ${
                active
                  ? "bg-blue-700 text-white font-semibold border-r-4 border-blue-300"
                  : "text-blue-200 hover:bg-blue-800 hover:text-white"
              }`}
            >
              <Icon className="w-5 h-5" />
              {label}
            </Link>
          );
        })}
      </nav>
      <div className="px-6 py-4 border-t border-blue-800 text-xs text-blue-400">
        © 2026 LaundryAja
      </div>
    </aside>
  );
}
