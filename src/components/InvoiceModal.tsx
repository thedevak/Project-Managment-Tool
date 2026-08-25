import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { generateId } from '../lib/utils';
import { Invoice, InvoiceStatus, InvoiceItem, CatalogItem } from '../types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  invoiceToEdit?: Invoice | null;
}

export default function InvoiceModal({ isOpen, onClose, invoiceToEdit }: Props) {
  const { clients, projects, items: catalogItems = [], addInvoice, updateInvoice, settings } = useAppContext();
  
  const [clientId, setClientId] = useState('');
  const [projectId, setProjectId] = useState('');
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [issueDate, setIssueDate] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [status, setStatus] = useState<InvoiceStatus>('Draft');
  const [items, setItems] = useState<InvoiceItem[]>([]);
  const [notes, setNotes] = useState('');
  const [taxRate, setTaxRate] = useState(0);

  useEffect(() => {
    if (invoiceToEdit) {
      setClientId(invoiceToEdit.clientId);
      setProjectId(invoiceToEdit.projectId || '');
      setInvoiceNumber(invoiceToEdit.invoiceNumber);
      setIssueDate(invoiceToEdit.issueDate ? invoiceToEdit.issueDate.split('T')[0] : '');
      setDueDate(invoiceToEdit.dueDate ? invoiceToEdit.dueDate.split('T')[0] : '');
      setStatus(invoiceToEdit.status);
      setItems(invoiceToEdit.items || []);
      setNotes(invoiceToEdit.notes || '');
      
      // Reverse calculate tax rate from subtotal and tax
      if (invoiceToEdit.subtotal > 0) {
        setTaxRate((invoiceToEdit.tax / invoiceToEdit.subtotal) * 100);
      } else {
        setTaxRate(0);
      }
    } else {
      setClientId('');
      setProjectId('');
      setInvoiceNumber(`INV-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`);
      setIssueDate(new Date().toISOString().split('T')[0]);
      
      const nextMonth = new Date();
      nextMonth.setMonth(nextMonth.getMonth() + 1);
      setDueDate(nextMonth.toISOString().split('T')[0]);
      
      setStatus('Draft');
      setItems([{ id: generateId(), description: '', quantity: 1, rate: 0 }]);
      setNotes('');
      setTaxRate(0);
    }
  }, [invoiceToEdit, isOpen]);

  if (!isOpen) return null;

  const handleAddItem = () => {
    setItems([...items, { id: generateId(), description: '', quantity: 1, rate: 0 }]);
  };

  const handleRemoveItem = (id: string) => {
    setItems(items.filter(item => item.id !== id));
  };

  const handleItemChange = (id: string, field: keyof InvoiceItem, value: any) => {
    setItems(items.map(item => {
      if (item.id === id) {
        return { ...item, [field]: value };
      }
      return item;
    }));
  };

  const handleCatalogSelect = (id: string, catalogItemId: string) => {
    const catalogItem = catalogItems.find(c => c.id === catalogItemId);
    if (catalogItem) {
      setItems(items.map(item => {
        if (item.id === id) {
          return { 
            ...item, 
            description: catalogItem.name + (catalogItem.description ? ` - ${catalogItem.description}` : ''),
            rate: catalogItem.price 
          };
        }
        return item;
      }));
    }
  };

  const calculateTotals = () => {
    const subtotal = items.reduce((sum, item) => sum + (item.quantity * item.rate), 0);
    const tax = subtotal * (taxRate / 100);
    const total = subtotal + tax;
    return { subtotal, tax, total };
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientId || !invoiceNumber || !issueDate || !dueDate || items.length === 0) return;

    const { subtotal, tax, total } = calculateTotals();

    const invoiceData = {
      clientId,
      projectId: projectId || undefined,
      invoiceNumber,
      issueDate: new Date(issueDate).toISOString(),
      dueDate: new Date(dueDate).toISOString(),
      status,
      items,
      subtotal,
      tax,
      total,
      notes,
    };

    if (invoiceToEdit) {
      updateInvoice(invoiceToEdit.id, invoiceData);
    } else {
      addInvoice({
        id: generateId(),
        ...invoiceData,
        createdAt: new Date().toISOString(),
      });
    }
    
    onClose();
  };

  const { subtotal, tax, total } = calculateTotals();

  const filteredProjects = projectId 
    ? projects // show all if we want to retain the selected
    : projects.filter(p => !p.isArchived || p.id === projectId);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-4xl overflow-hidden my-8">
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <h2 className="text-lg font-semibold text-gray-900">{invoiceToEdit ? 'Edit Invoice' : 'Create New Invoice'}</h2>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-0">
          <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700">Client *</label>
                <select
                  required
                  value={clientId}
                  onChange={(e) => setClientId(e.target.value)}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-gray-900 focus:ring-gray-900 sm:text-sm px-3 py-2 border outline-none bg-white"
                >
                  <option value="">Select a client...</option>
                  {clients.map(client => (
                    <option key={client.id} value={client.id}>{client.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Related Project</label>
                <select
                  value={projectId}
                  onChange={(e) => setProjectId(e.target.value)}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-gray-900 focus:ring-gray-900 sm:text-sm px-3 py-2 border outline-none bg-white"
                >
                  <option value="">None</option>
                  {projects.filter(p => !p.isArchived || p.id === projectId).map(project => (
                    <option key={project.id} value={project.id}>{project.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Invoice Number *</label>
                <input
                  type="text"
                  required
                  value={invoiceNumber}
                  onChange={(e) => setInvoiceNumber(e.target.value)}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-gray-900 focus:ring-gray-900 sm:text-sm px-3 py-2 border outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as InvoiceStatus)}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-gray-900 focus:ring-gray-900 sm:text-sm px-3 py-2 border outline-none bg-white"
                >
                  <option value="Draft">Draft</option>
                  <option value="Sent">Sent</option>
                  <option value="Paid">Paid</option>
                  <option value="Overdue">Overdue</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Issue Date *</label>
                <input
                  type="date"
                  required
                  value={issueDate}
                  onChange={(e) => setIssueDate(e.target.value)}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-gray-900 focus:ring-gray-900 sm:text-sm px-3 py-2 border outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Due Date *</label>
                <input
                  type="date"
                  required
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-gray-900 focus:ring-gray-900 sm:text-sm px-3 py-2 border outline-none"
                />
              </div>
            </div>

            <div className="mt-8">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium text-gray-900">Line Items</h3>
              </div>
              
              <div className="border border-gray-200 rounded-lg overflow-hidden bg-gray-50">
                <div className="grid grid-cols-12 gap-4 p-4 border-b border-gray-200 font-medium text-sm text-gray-700">
                  <div className="col-span-12 sm:col-span-6">Description / Item</div>
                  <div className="col-span-4 sm:col-span-2">Qty</div>
                  <div className="col-span-4 sm:col-span-2">Rate ({settings.currency})</div>
                  <div className="col-span-3 sm:col-span-1 text-right">Amount</div>
                  <div className="col-span-1 text-center"></div>
                </div>

                <div className="divide-y divide-gray-100 bg-white">
                  {items.map((item, index) => (
                    <div key={item.id} className="grid grid-cols-12 gap-4 p-4 items-center">
                      <div className="col-span-12 sm:col-span-6 space-y-2">
                        <input
                          type="text"
                          placeholder="Description"
                          value={item.description}
                          onChange={(e) => handleItemChange(item.id, 'description', e.target.value)}
                          className="block w-full rounded-md border-gray-300 shadow-sm focus:border-gray-900 focus:ring-gray-900 sm:text-sm px-3 py-2 border outline-none"
                          required
                        />
                        {catalogItems.length > 0 && (
                          <select
                            onChange={(e) => {
                              if (e.target.value) handleCatalogSelect(item.id, e.target.value);
                            }}
                            className="block w-full text-xs rounded-md border-gray-300 shadow-sm focus:border-gray-900 focus:ring-gray-900 px-2 py-1.5 border outline-none bg-gray-50 text-gray-600"
                          >
                            <option value="">Insert from catalog...</option>
                            {catalogItems.map(c => (
                              <option key={c.id} value={c.id}>{c.name} ({c.price})</option>
                            ))}
                          </select>
                        )}
                      </div>
                      <div className="col-span-4 sm:col-span-2">
                        <input
                          type="number"
                          min="0.1"
                          step="0.01"
                          value={item.quantity}
                          onChange={(e) => handleItemChange(item.id, 'quantity', parseFloat(e.target.value) || 0)}
                          className="block w-full rounded-md border-gray-300 shadow-sm focus:border-gray-900 focus:ring-gray-900 sm:text-sm px-3 py-2 border outline-none"
                          required
                        />
                      </div>
                      <div className="col-span-4 sm:col-span-2">
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={item.rate}
                          onChange={(e) => handleItemChange(item.id, 'rate', parseFloat(e.target.value) || 0)}
                          className="block w-full rounded-md border-gray-300 shadow-sm focus:border-gray-900 focus:ring-gray-900 sm:text-sm px-3 py-2 border outline-none"
                          required
                        />
                      </div>
                      <div className="col-span-3 sm:col-span-1 text-right font-medium text-sm text-gray-900">
                        {(item.quantity * item.rate).toFixed(2)}
                      </div>
                      <div className="col-span-1 text-center">
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(item.id)}
                          className="text-red-500 hover:text-red-700 p-1 rounded hover:bg-red-50 transition-colors"
                          disabled={items.length === 1}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="p-4 bg-white border-t border-gray-100">
                  <button
                    type="button"
                    onClick={handleAddItem}
                    className="inline-flex items-center px-3 py-1.5 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-900"
                  >
                    <Plus className="w-4 h-4 mr-1.5" />
                    Add Line Item
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes / Terms</label>
                <textarea
                  rows={4}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="block w-full rounded-md border-gray-300 shadow-sm focus:border-gray-900 focus:ring-gray-900 sm:text-sm px-3 py-2 border outline-none"
                  placeholder="Payment instructions, thank you note, etc."
                />
              </div>

              <div className="bg-gray-50 p-6 rounded-lg border border-gray-200 h-fit">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-sm text-gray-600">Subtotal</span>
                  <span className="text-sm font-medium text-gray-900">{subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center mb-4">
                  <div className="flex items-center">
                    <span className="text-sm text-gray-600 mr-2">Tax Rate (%)</span>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="0.1"
                      value={taxRate}
                      onChange={(e) => setTaxRate(parseFloat(e.target.value) || 0)}
                      className="w-20 rounded-md border-gray-300 shadow-sm focus:border-gray-900 focus:ring-gray-900 sm:text-sm px-2 py-1 border outline-none"
                    />
                  </div>
                  <span className="text-sm font-medium text-gray-900">{tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center pt-4 border-t border-gray-200">
                  <span className="text-base font-bold text-gray-900">Total</span>
                  <span className="text-xl font-bold text-gray-900">
                    {settings.currency} {total.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="px-6 py-4 border-t border-gray-100 flex justify-end space-x-3 bg-gray-50">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-900"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-gray-900 border border-transparent rounded-md shadow-sm hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-900"
            >
              {invoiceToEdit ? 'Save Changes' : 'Create Invoice'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
