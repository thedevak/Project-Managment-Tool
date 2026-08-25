import { Client, Expense, Invoice, Project, Task, AppState } from './types';

export const initialData: AppState = {
  settings: {
    currency: 'INR',
    businessName: 'My Freelance Business',
  },
  clients: [
    {
      id: 'c1',
      name: 'Acme Corp',
      email: 'contact@acme.com',
      company: 'Acme Corporation',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'c2',
      name: 'TechFlow Solutions',
      email: 'hello@techflow.io',
      phone: '+91 9876543210',
      createdAt: new Date().toISOString(),
    }
  ],
  projects: [
    {
      id: 'p1',
      clientId: 'c1',
      name: 'E-commerce Redesign',
      description: 'Full redesign of the Acme Corp e-commerce platform.',
      status: 'Active',
      priority: 'High',
      category: 'Web Design',
      startDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
      dueDate: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000).toISOString(),
      budget: 150000,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'p2',
      clientId: 'c2',
      name: 'Mobile App MVP',
      description: 'React Native app for TechFlow startup.',
      status: 'Planning',
      priority: 'Medium',
      category: 'App Development',
      startDate: new Date().toISOString(),
      dueDate: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000).toISOString(),
      budget: 350000,
      createdAt: new Date().toISOString(),
    }
  ],
  tasks: [
    {
      id: 't1',
      projectId: 'p1',
      title: 'Design System creation',
      description: 'Setup colors, typography, and core components in Figma.',
      status: 'Done',
      priority: 'High',
      dueDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      createdAt: new Date().toISOString(),
    },
    {
      id: 't2',
      projectId: 'p1',
      title: 'Homepage Mockups',
      status: 'In Progress',
      priority: 'High',
      dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
      createdAt: new Date().toISOString(),
    },
    {
      id: 't3',
      title: 'Update Portfolio',
      description: 'Add recent projects to personal website.',
      status: 'To Do',
      priority: 'Low',
      createdAt: new Date().toISOString(),
    }
  ],
  invoices: [
    {
      id: 'i1',
      clientId: 'c1',
      projectId: 'p1',
      invoiceNumber: 'INV-2023-001',
      issueDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
      status: 'Sent',
      items: [
        { id: 'item1', description: 'Initial Deposit (30%)', quantity: 1, rate: 45000 }
      ],
      subtotal: 45000,
      tax: 0,
      total: 45000,
      createdAt: new Date().toISOString(),
    }
  ],
  expenses: [
    {
      id: 'e1',
      category: 'Software Subscription',
      amount: 1200,
      date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      description: 'Figma Professional Plan',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'e2',
      category: 'Marketing',
      amount: 5000,
      date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
      description: 'LinkedIn Ads for Freelance services',
      createdAt: new Date().toISOString(),
    }
  ],
  items: [
    {
      id: 'item1',
      type: 'Service',
      name: 'Web Design',
      description: 'Custom website design (per hour)',
      price: 2500,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'item2',
      type: 'Product',
      name: 'Website Template',
      description: 'Premium e-commerce template',
      price: 5000,
      createdAt: new Date().toISOString(),
    }
  ]
};
