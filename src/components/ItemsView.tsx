import React, { useState, useMemo } from 'react';
import { useAppContext } from '../context/AppContext';
import { formatCurrency } from '../lib/utils';
import { Plus, Edit2, Trash2, Search, Package, Briefcase, ChevronDown } from 'lucide-react';
import ItemModal from './ItemModal';
import { CatalogItem, ItemType } from '../types';

export default function ItemsView() {
  const { items = [], settings, deleteItem } = useAppContext();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<CatalogItem | null>(null);
  const [initialType, setInitialType] = useState<ItemType>('Service');
  
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'Product' | 'Service'>('all');
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this item?')) {
      deleteItem(id);
    }
  };

  const openEditModal = (item: CatalogItem) => {
    setEditingItem(item);
    setIsModalOpen(true);
  };

  const openCreateModal = (type: ItemType) => {
    setEditingItem(null);
    setInitialType(type);
    setIsModalOpen(true);
    setDropdownOpen(false);
  };

  const filteredItems = useMemo(() => {
    return items.filter(item => {
      if (typeFilter !== 'all' && item.type !== typeFilter) return false;
      
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        if (
          !item.name.toLowerCase().includes(query) &&
          !(item.description && item.description.toLowerCase().includes(query))
        ) {
          return false;
        }
      }
      return true;
    }).sort((a, b) => a.name.localeCompare(b.name));
  }, [items, typeFilter, searchQuery]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto h-full flex flex-col">
      <div className="sm:flex sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Products & Services</h1>
          <p className="mt-1 text-sm text-gray-500">Manage your catalog of billable items.</p>
        </div>
        <div className="mt-4 sm:mt-0 flex space-x-3 relative">
          <div className="inline-flex rounded-md shadow-sm">
            <button
              type="button"
              onClick={() => openCreateModal('Service')}
              className="inline-flex items-center rounded-l-md bg-gray-900 px-3 py-2 text-sm font-semibold text-white hover:bg-gray-800 focus:z-10"
            >
              <Plus className="-ml-0.5 mr-1.5 h-5 w-5" />
              Add Item
            </button>
            <button
              type="button"
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="inline-flex items-center rounded-r-md border-l border-gray-700 bg-gray-900 px-2 py-2 text-white hover:bg-gray-800 focus:z-10"
            >
              <ChevronDown className="h-5 w-5" />
            </button>
          </div>
          
          {dropdownOpen && (
            <div className="absolute right-0 top-11 mt-1 w-48 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 z-10">
              <div className="py-1" role="menu">
                <button
                  onClick={() => openCreateModal('Product')}
                  className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center"
                >
                  <Package className="mr-3 h-4 w-4 text-gray-400" />
                  Add Product
                </button>
                <button
                  onClick={() => openCreateModal('Service')}
                  className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center"
                >
                  <Briefcase className="mr-3 h-4 w-4 text-gray-400" />
                  Add Service
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="flex-1 flex flex-col sm:flex-row gap-4 w-full">
          <div className="relative flex-1 max-w-sm">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search catalog..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="block w-full pl-10 pr-3 py-2 border border-gray-200 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:border-gray-900 focus:ring-1 focus:ring-gray-900 sm:text-sm"
            />
          </div>
        </div>
        <div className="flex items-center shrink-0 w-full sm:w-auto bg-gray-100 p-1 rounded-lg">
          <button
            onClick={() => setTypeFilter('all')}
            className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${typeFilter === 'all' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
          >
            All
          </button>
          <button
            onClick={() => setTypeFilter('Product')}
            className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors flex items-center ${typeFilter === 'Product' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
          >
            <Package className="w-4 h-4 mr-1.5" /> Products
          </button>
          <button
            onClick={() => setTypeFilter('Service')}
            className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors flex items-center ${typeFilter === 'Service' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
          >
            <Briefcase className="w-4 h-4 mr-1.5" /> Services
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredItems.map(item => (
          <div key={item.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md hover:border-gray-200 transition-all group relative">
            <div className="flex justify-between items-start mb-4">
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border uppercase tracking-wider ${
                item.type === 'Product' ? 'bg-indigo-50 text-indigo-700 border-indigo-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200'
              }`}>
                {item.type === 'Product' ? <Package className="w-3.5 h-3.5 mr-1" /> : <Briefcase className="w-3.5 h-3.5 mr-1" />}
                {item.type}
              </span>
              
              <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => openEditModal(item)} className="p-1.5 text-gray-400 hover:text-blue-600 rounded-md hover:bg-blue-50 transition-colors" title="Edit Item">
                  <Edit2 className="h-4 w-4" />
                </button>
                <button onClick={() => handleDelete(item.id)} className="p-1.5 text-gray-400 hover:text-red-600 rounded-md hover:bg-red-50 transition-colors" title="Delete Item">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
            
            <h3 className="text-lg font-bold text-gray-900 truncate">{item.name}</h3>
            <p className="mt-2 text-sm text-gray-500 line-clamp-2 min-h-[2.5rem]">{item.description || 'No description'}</p>
            
            <div className="mt-5 pt-4 border-t border-gray-100">
              <span className="text-xl font-bold text-gray-900">{formatCurrency(item.price, settings.currency)}</span>
              {item.type === 'Service' && <span className="text-sm text-gray-500 font-medium ml-1">/ hr</span>}
            </div>
          </div>
        ))}
        {filteredItems.length === 0 && (
          <div className="col-span-full py-12 text-center bg-gray-50 rounded-xl border border-dashed border-gray-200">
            <Package className="mx-auto h-12 w-12 text-gray-300" />
            <h3 className="mt-2 text-sm font-semibold text-gray-900">No items found</h3>
            <p className="mt-1 text-sm text-gray-500">
              Get started by adding a new product or service to your catalog.
            </p>
          </div>
        )}
      </div>

      <ItemModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        itemToEdit={editingItem} 
        initialType={initialType} 
      />
    </div>
  );
}
