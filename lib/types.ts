export type CustomerStatus = "active" | "inactive";

export interface Customer {
  id: string;
  name: string;
  phone: string;
  address: string;
  email?: string;
  status: CustomerStatus;
  createdAt: string;
}

export type ServiceCategory = "cuci_kering" | "cuci_setrika" | "setrika" | "dry_clean" | "express";

export interface Service {
  id: string;
  name: string;
  category: ServiceCategory;
  pricePerKg: number;
  estimatedDays: number;
  description?: string;
  isActive: boolean;
}

export type WashStatus = "diterima" | "dicuci" | "disetrika" | "selesai" | "diambil";

export interface TransactionItem {
  serviceId: string;
  serviceName: string;
  weight: number;
  pricePerKg: number;
  subtotal: number;
}

export interface Transaction {
  id: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  items: TransactionItem[];
  totalAmount: number;
  status: WashStatus;
  notes?: string;
  createdAt: string;
  estimatedDone: string;
  completedAt?: string;
}
