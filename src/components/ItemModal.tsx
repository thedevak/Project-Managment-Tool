import React, { useState, useEffect } from 'react';
import { X, Package, Briefcase } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { generateId } from '../lib/utils';
import { CatalogItem, ItemType } from '../types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  itemToEdit?: CatalogItem | null;
  initialType?: ItemType;
}

export default function ItemModal({ isOpen, onClose, itemToEdit, initialType = 'Service' }: Props) {
  const { addItem, updateItem } = useAppContext();
  
  const [type, setType] = useState<ItemType>(initialType);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');

  useEffect(() => {
    if (itemToEdit) {
      setType(itemToEdit.type);
      setName(itemToEdit.name);
      setDescription(itemToEdit.description || '');
      setPrice(itemToEdit.price.toString());
    } else {
      setType(initialType);
      setName('');
      setDescription('');
      setPrice('');
    }
  }, [itemToEdit, isOpen, initialType]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !price) return;

    const itemData = {
      type,
      name,
      description,
      price: parseFloat(price),
    };

    if (itemToEdit) {
      updateItem(itemToEdit.id, itemData);
    } else {
      addItem({
        id: generateId(),
        ...itemData,
        createdAt: new Date().toISOString(),
      });
    }
    
    onClose();
    if (!itemToEdit) {
      setType(initialType);
      setName('');
      setDescription('');
      setPrice('');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden my-8">
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <h2 className="text-lg font-semibold text-gray-900">
            {itemToEdit ? `Edit ${itemToEdit.type}` : `Add New ${type}`}
          </h2>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6">
          <div className="space-y-6">
            {!itemToEdit && (
              <div className="flex space-x-4 mb-2">
                <button
                  type="button"
                  onClick={() => setType('Product')}
                  className={`flex-1 flex items-center justify-center py-2 px-4 rounded-md border text-sm font-medium transition-colors ${
                    type === 'Product' 
                      ? 'border-gray-900 bg-gray-900 text-white' 
                      : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <Package className="w-4 h-4 mr-2" />
                  Product
                </button>
                <button
                  type="button"
                  onClick={() => setType('Service')}
                  className={`flex-1 flex items-center justify-center py-2 px-4 rounded-md border text-sm font-medium transition-colors ${
                    type === 'Service' 
                      ? 'border-gray-900 bg-gray-900 text-white' 
                      : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <Briefcase className="w-4 h-4 mr-2" />
                  Service
                </button>
              </div>
            )}

            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700">Name *</label>
              <input
                type="text"
                id="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-gray-900 focus:ring-gray-900 sm:text-sm px-3 py-2 border outline-none"
                placeholder={`e.g. ${type === 'Product' ? 'Website Template' : 'Web Design'}`}
              />
            </div>
            
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700">Description</label>
              <textarea
                id="description"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-gray-900 focus:ring-gray-900 sm:text-sm px-3 py-2 border outline-none"
                placeholder="Briefly describe what this includes..."
              />
            </div>

            <div>
              <label htmlFor="price" className="block text-sm font-medium text-gray-700">Price / Rate *</label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <span className="text-gray-500 sm:text-sm">₹</span>
                </div>
                <input
                  type="number"
                  id="price"
                  required
                  min="0"
                  step="0.01"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="focus:ring-gray-900 focus:border-gray-900 block w-full pl-7 pr-12 sm:text-sm border-gray-300 rounded-md py-2 border outline-none"
                  placeholder="0.00"
                />
              </div>
            </div>
          </div>

          <div className="mt-8 pt-5 border-t border-gray-100 flex justify-end space-x-3">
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
              {itemToEdit ? 'Save Changes' : `Add ${type}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
