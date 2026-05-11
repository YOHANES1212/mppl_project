"use client";
import { Customer, Service, Transaction } from "./types";

const CUSTOMERS_KEY = "laundry_customers";
const SERVICES_KEY = "laundry_services";
const TRANSACTIONS_KEY = "laundry_transactions";

// Default seed data
const defaultCustomers: Customer[] = [
  { id: "C001", name: "Budi Santoso", phone: "081234567890", address: "Jl. Merdeka No. 10", email: "budi@email.com", status: "active", createdAt: "2026-01-05" },
  { id: "C002", name: "Siti Rahayu", phone: "082345678901", address: "Jl. Sudirman No. 5", status: "active", createdAt: "2026-01-10" },
  { id: "C003", name: "Ahmad Fauzi", phone: "083456789012", address: "Jl. Diponegoro No. 20", status: "active", createdAt: "2026-02-01" },
];

const defaultServices: Service[] = [
  { id: "S001", name: "Cuci Kering", category: "cuci_kering", pricePerKg: 5000, estimatedDays: 2, description: "Cuci tanpa setrika", isActive: true },
  { id: "S002", name: "Cuci + Setrika", category: "cuci_setrika", pricePerKg: 8000, estimatedDays: 3, description: "Cuci dan setrika rapi", isActive: true },
  { id: "S003", name: "Setrika Saja", category: "setrika", pricePerKg: 4000, estimatedDays: 1, description: "Hanya setrika", isActive: true },
  { id: "S004", name: "Dry Clean", category: "dry_clean", pricePerKg: 15000, estimatedDays: 4, description: "Dry cleaning profesional", isActive: true },
  { id: "S005", name: "Express (1 Hari)", category: "express", pricePerKg: 12000, estimatedDays: 1, description: "Selesai dalam 1 hari", isActive: true },
];

const defaultTransactions: Transaction[] = [
  {
    id: "T001", customerId: "C001", customerName: "Budi Santoso", customerPhone: "081234567890",
    items: [{ serviceId: "S002", serviceName: "Cuci + Setrika", weight: 3, pricePerKg: 8000, subtotal: 24000 }],
    totalAmount: 24000, status: "selesai", createdAt: "2026-05-01", estimatedDone: "2026-05-04", completedAt: "2026-05-04",
  },
  {
    id: "T002", customerId: "C002", customerName: "Siti Rahayu", customerPhone: "082345678901",
    items: [{ serviceId: "S001", serviceName: "Cuci Kering", weight: 2, pricePerKg: 5000, subtotal: 10000 }],
    totalAmount: 10000, status: "dicuci", createdAt: "2026-05-08", estimatedDone: "2026-05-10",
  },
  {
    id: "T003", customerId: "C003", customerName: "Ahmad Fauzi", customerPhone: "083456789012",
    items: [{ serviceId: "S005", serviceName: "Express (1 Hari)", weight: 1.5, pricePerKg: 12000, subtotal: 18000 }],
    totalAmount: 18000, status: "diterima", createdAt: "2026-05-10", estimatedDone: "2026-05-11",
  },
  {
    id: "T004", customerId: "C001", customerName: "Budi Santoso", customerPhone: "081234567890",
    items: [{ serviceId: "S002", serviceName: "Cuci + Setrika", weight: 4, pricePerKg: 8000, subtotal: 32000 }],
    totalAmount: 32000, status: "diambil", createdAt: "2026-04-20", estimatedDone: "2026-04-23", completedAt: "2026-04-23",
  },
];

function isBrowser() {
  return typeof window !== "undefined";
}

function getItem<T>(key: string, fallback: T[]): T[] {
  if (!isBrowser()) return fallback;
  const raw = localStorage.getItem(key);
  if (!raw) {
    localStorage.setItem(key, JSON.stringify(fallback));
    return fallback;
  }
  return JSON.parse(raw) as T[];
}

function setItem<T>(key: string, data: T[]) {
  if (!isBrowser()) return;
  localStorage.setItem(key, JSON.stringify(data));
}

export const customerStore = {
  getAll: () => getItem<Customer>(CUSTOMERS_KEY, defaultCustomers),
  save: (data: Customer[]) => setItem(CUSTOMERS_KEY, data),
  add: (c: Customer) => {
    const all = customerStore.getAll();
    all.push(c);
    customerStore.save(all);
  },
  update: (c: Customer) => {
    const all = customerStore.getAll().map((x) => (x.id === c.id ? c : x));
    customerStore.save(all);
  },
  delete: (id: string) => {
    customerStore.save(customerStore.getAll().filter((x) => x.id !== id));
  },
};

export const serviceStore = {
  getAll: () => getItem<Service>(SERVICES_KEY, defaultServices),
  save: (data: Service[]) => setItem(SERVICES_KEY, data),
  add: (s: Service) => {
    const all = serviceStore.getAll();
    all.push(s);
    serviceStore.save(all);
  },
  update: (s: Service) => {
    const all = serviceStore.getAll().map((x) => (x.id === s.id ? s : x));
    serviceStore.save(all);
  },
  delete: (id: string) => {
    serviceStore.save(serviceStore.getAll().filter((x) => x.id !== id));
  },
};

export const transactionStore = {
  getAll: () => getItem<Transaction>(TRANSACTIONS_KEY, defaultTransactions),
  save: (data: Transaction[]) => setItem(TRANSACTIONS_KEY, data),
  add: (t: Transaction) => {
    const all = transactionStore.getAll();
    all.push(t);
    transactionStore.save(all);
  },
  update: (t: Transaction) => {
    const all = transactionStore.getAll().map((x) => (x.id === t.id ? t : x));
    transactionStore.save(all);
  },
  delete: (id: string) => {
    transactionStore.save(transactionStore.getAll().filter((x) => x.id !== id));
  },
};

export function generateId(prefix: string, items: { id: string }[]) {
  const nums = items.map((i) => parseInt(i.id.replace(prefix, "")) || 0);
  const next = nums.length ? Math.max(...nums) + 1 : 1;
  return `${prefix}${String(next).padStart(3, "0")}`;
}
