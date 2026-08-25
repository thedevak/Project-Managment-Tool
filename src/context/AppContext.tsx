import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { AppState, Client, Expense, Invoice, Project, Task, Settings, CatalogItem } from '../types';
import { initialData } from '../data';

interface AppContextType extends AppState {
  addClient: (client: Client) => void;
  updateClient: (id: string, updates: Partial<Client>) => void;
  deleteClient: (id: string) => void;
  
  addProject: (project: Project) => void;
  updateProject: (id: string, updates: Partial<Project>) => void;
  deleteProject: (id: string) => void;
  
  addTask: (task: Task) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  
  addInvoice: (invoice: Invoice) => void;
  updateInvoice: (id: string, updates: Partial<Invoice>) => void;
  deleteInvoice: (id: string) => void;
  
  addExpense: (expense: Expense) => void;
  updateExpense: (id: string, updates: Partial<Expense>) => void;
  deleteExpense: (id: string) => void;
  
  addItem: (item: CatalogItem) => void;
  updateItem: (id: string, updates: Partial<CatalogItem>) => void;
  deleteItem: (id: string) => void;
  
  updateSettings: (settings: Partial<Settings>) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const STORAGE_KEY = 'freelance-os-data';

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          return { 
            ...initialData, 
            ...parsed, 
            items: parsed.items || initialData.items || [] 
          };
        } catch (e) {
          console.error('Failed to parse local storage', e);
        }
      }
    } catch (e) {
      console.warn('localStorage is not available, falling back to initial data');
    }
    return initialData;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Ignore if localStorage is not available
    }
  }, [state]);

  const addClient = (client: Client) => setState(s => ({ ...s, clients: [...s.clients, client] }));
  const updateClient = (id: string, updates: Partial<Client>) => setState(s => ({
    ...s, clients: s.clients.map(c => c.id === id ? { ...c, ...updates } : c)
  }));
  const deleteClient = (id: string) => setState(s => ({
    ...s, clients: s.clients.filter(c => c.id !== id)
  }));

  const addProject = (project: Project) => setState(s => ({ ...s, projects: [...s.projects, project] }));
  const updateProject = (id: string, updates: Partial<Project>) => setState(s => ({
    ...s, projects: s.projects.map(p => p.id === id ? { ...p, ...updates } : p)
  }));
  const deleteProject = (id: string) => setState(s => ({
    ...s, projects: s.projects.filter(p => p.id !== id)
  }));

  const addTask = (task: Task) => setState(s => ({ ...s, tasks: [...s.tasks, task] }));
  const updateTask = (id: string, updates: Partial<Task>) => setState(s => ({
    ...s, tasks: s.tasks.map(t => t.id === id ? { ...t, ...updates } : t)
  }));
  const deleteTask = (id: string) => setState(s => ({
    ...s, tasks: s.tasks.filter(t => t.id !== id)
  }));

  const addInvoice = (invoice: Invoice) => setState(s => ({ ...s, invoices: [...s.invoices, invoice] }));
  const updateInvoice = (id: string, updates: Partial<Invoice>) => setState(s => ({
    ...s, invoices: s.invoices.map(i => i.id === id ? { ...i, ...updates } : i)
  }));
  const deleteInvoice = (id: string) => setState(s => ({
    ...s, invoices: s.invoices.filter(i => i.id !== id)
  }));

  const addExpense = (expense: Expense) => setState(s => ({ ...s, expenses: [...s.expenses, expense] }));
  const updateExpense = (id: string, updates: Partial<Expense>) => setState(s => ({
    ...s, expenses: s.expenses.map(e => e.id === id ? { ...e, ...updates } : e)
  }));
  const deleteExpense = (id: string) => setState(s => ({
    ...s, expenses: s.expenses.filter(e => e.id !== id)
  }));

  const addItem = (item: CatalogItem) => setState(s => ({ ...s, items: [...s.items, item] }));
  const updateItem = (id: string, updates: Partial<CatalogItem>) => setState(s => ({
    ...s, items: s.items.map(i => i.id === id ? { ...i, ...updates } : i)
  }));
  const deleteItem = (id: string) => setState(s => ({
    ...s, items: s.items.filter(i => i.id !== id)
  }));

  const updateSettings = (updates: Partial<Settings>) => setState(s => ({
    ...s, settings: { ...s.settings, ...updates }
  }));

  return (
    <AppContext.Provider value={{
      ...state,
      addClient, updateClient, deleteClient,
      addProject, updateProject, deleteProject,
      addTask, updateTask, deleteTask,
      addInvoice, updateInvoice, deleteInvoice,
      addExpense, updateExpense, deleteExpense,
      addItem, updateItem, deleteItem,
      updateSettings
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
