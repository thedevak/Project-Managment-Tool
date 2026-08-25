export type Currency = 'INR' | 'USD' | 'EUR' | 'GBP';

export interface Settings {
  currency: Currency;
  businessName: string;
  logoUrl?: string;
  taxId?: string;
  address?: string;
  email?: string;
  phone?: string;
  website?: string;
  bankName?: string;
  accountName?: string;
  accountNumber?: string;
  routingNumber?: string;
  swiftCode?: string;
}

export interface Client {
  id: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  createdAt: string;
}

export type ProjectStatus = 'Planning' | 'Active' | 'On Hold' | 'Completed';
export type Priority = 'Low' | 'Medium' | 'High';

export interface Project {
  id: string;
  clientId: string;
  name: string;
  description?: string;
  status: ProjectStatus;
  priority: Priority;
  category: string;
  startDate: string;
  dueDate: string;
  budget?: number;
  isArchived?: boolean;
  createdAt: string;
}

export type TaskStatus = 'To Do' | 'In Progress' | 'Review' | 'Done';

export interface Task {
  id: string;
  projectId?: string; // Optional, can be independent
  title: string;
  description?: string;
  status: TaskStatus;
  priority: Priority;
  dueDate?: string;
  createdAt: string;
}

export type InvoiceStatus = 'Draft' | 'Sent' | 'Paid' | 'Overdue';

export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  rate: number;
}

export interface Invoice {
  id: string;
  clientId: string;
  projectId?: string;
  invoiceNumber: string;
  issueDate: string;
  dueDate: string;
  status: InvoiceStatus;
  items: InvoiceItem[];
  subtotal: number;
  tax: number;
  total: number;
  notes?: string;
  createdAt: string;
}

export interface Expense {
  id: string;
  category: string;
  amount: number;
  date: string;
  description: string;
  receiptUrl?: string;
  createdAt: string;
}

export type ItemType = 'Product' | 'Service';

export interface CatalogItem {
  id: string;
  type: ItemType;
  name: string;
  description?: string;
  price: number;
  createdAt: string;
}

export interface AppState {
  settings: Settings;
  clients: Client[];
  projects: Project[];
  tasks: Task[];
  invoices: Invoice[];
  expenses: Expense[];
  items: CatalogItem[];
}
