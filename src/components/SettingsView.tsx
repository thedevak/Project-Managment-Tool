import React, { useState, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { Currency, Settings } from '../types';
import { Save, Building2, CreditCard, Link as LinkIcon, Image as ImageIcon } from 'lucide-react';

export default function SettingsView() {
  const { settings, updateSettings } = useAppContext();
  
  const [formData, setFormData] = useState<Settings>({
    currency: 'INR',
    businessName: '',
    logoUrl: '',
    taxId: '',
    address: '',
    email: '',
    phone: '',
    website: '',
    bankName: '',
    accountName: '',
    accountNumber: '',
    routingNumber: '',
    swiftCode: '',
  });

  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    setFormData(prev => ({ ...prev, ...settings }));
  }, [settings]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = () => {
    updateSettings(formData);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Company Settings</h1>
        <p className="mt-1 text-sm text-gray-500">Manage your business profile, contact details, and bank information for invoices.</p>
      </div>

      <div className="bg-white shadow-sm border border-gray-100 rounded-xl overflow-hidden">
        {/* General Info */}
        <div className="px-4 py-5 sm:p-6 space-y-6">
          <div className="flex items-center space-x-2 text-lg font-semibold text-gray-900 pb-2 border-b border-gray-100">
            <Building2 className="w-5 h-5 text-gray-400" />
            <h2>General Information</h2>
          </div>
          
          <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-2">
            <div>
              <label htmlFor="businessName" className="block text-sm font-medium text-gray-700">Business/Freelance Name</label>
              <input
                type="text" name="businessName" id="businessName"
                value={formData.businessName} onChange={handleChange}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-gray-900 focus:ring-gray-900 sm:text-sm px-3 py-2 border outline-none"
              />
            </div>
            
            <div>
              <label htmlFor="currency" className="block text-sm font-medium text-gray-700">Default Currency</label>
              <select
                id="currency" name="currency"
                value={formData.currency} onChange={handleChange}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-gray-900 focus:ring-gray-900 sm:text-sm px-3 py-2 border outline-none bg-white"
              >
                <option value="INR">INR (₹)</option>
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
              </select>
            </div>

            <div>
              <label htmlFor="taxId" className="block text-sm font-medium text-gray-700">Tax ID / VAT / GSTIN</label>
              <input
                type="text" name="taxId" id="taxId"
                value={formData.taxId || ''} onChange={handleChange}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-gray-900 focus:ring-gray-900 sm:text-sm px-3 py-2 border outline-none"
              />
            </div>

            <div>
              <label htmlFor="logoUrl" className="block text-sm font-medium text-gray-700">Logo Image URL</label>
              <div className="mt-1 flex rounded-md shadow-sm">
                <span className="inline-flex items-center rounded-l-md border border-r-0 border-gray-300 bg-gray-50 px-3 text-gray-500 sm:text-sm">
                  <ImageIcon className="h-4 w-4" />
                </span>
                <input
                  type="url" name="logoUrl" id="logoUrl"
                  value={formData.logoUrl || ''} onChange={handleChange}
                  placeholder="https://example.com/logo.png"
                  className="block w-full min-w-0 flex-1 rounded-none rounded-r-md border-gray-300 focus:border-gray-900 focus:ring-gray-900 sm:text-sm px-3 py-2 border outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Contact Info */}
        <div className="px-4 py-5 sm:p-6 space-y-6 border-t border-gray-100">
          <div className="flex items-center space-x-2 text-lg font-semibold text-gray-900 pb-2 border-b border-gray-100">
            <LinkIcon className="w-5 h-5 text-gray-400" />
            <h2>Contact & Address</h2>
          </div>
          
          <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-2">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">Business Email</label>
              <input
                type="email" name="email" id="email"
                value={formData.email || ''} onChange={handleChange}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-gray-900 focus:ring-gray-900 sm:text-sm px-3 py-2 border outline-none"
              />
            </div>
            
            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-gray-700">Phone Number</label>
              <input
                type="text" name="phone" id="phone"
                value={formData.phone || ''} onChange={handleChange}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-gray-900 focus:ring-gray-900 sm:text-sm px-3 py-2 border outline-none"
              />
            </div>

            <div>
              <label htmlFor="website" className="block text-sm font-medium text-gray-700">Website</label>
              <input
                type="url" name="website" id="website"
                value={formData.website || ''} onChange={handleChange}
                placeholder="https://example.com"
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-gray-900 focus:ring-gray-900 sm:text-sm px-3 py-2 border outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="address" className="block text-sm font-medium text-gray-700">Business Address</label>
              <textarea
                name="address" id="address" rows={3}
                value={formData.address || ''} onChange={handleChange}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-gray-900 focus:ring-gray-900 sm:text-sm px-3 py-2 border outline-none"
              />
            </div>
          </div>
        </div>

        {/* Bank Info */}
        <div className="px-4 py-5 sm:p-6 space-y-6 border-t border-gray-100">
          <div className="flex items-center space-x-2 text-lg font-semibold text-gray-900 pb-2 border-b border-gray-100">
            <CreditCard className="w-5 h-5 text-gray-400" />
            <h2>Payment & Bank Information</h2>
          </div>
          <p className="text-sm text-gray-500 mb-4">This information will be displayed on your invoices.</p>
          
          <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-2">
            <div>
              <label htmlFor="bankName" className="block text-sm font-medium text-gray-700">Bank Name</label>
              <input
                type="text" name="bankName" id="bankName"
                value={formData.bankName || ''} onChange={handleChange}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-gray-900 focus:ring-gray-900 sm:text-sm px-3 py-2 border outline-none"
              />
            </div>
            
            <div>
              <label htmlFor="accountName" className="block text-sm font-medium text-gray-700">Account Holder Name</label>
              <input
                type="text" name="accountName" id="accountName"
                value={formData.accountName || ''} onChange={handleChange}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-gray-900 focus:ring-gray-900 sm:text-sm px-3 py-2 border outline-none"
              />
            </div>

            <div>
              <label htmlFor="accountNumber" className="block text-sm font-medium text-gray-700">Account Number</label>
              <input
                type="text" name="accountNumber" id="accountNumber"
                value={formData.accountNumber || ''} onChange={handleChange}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-gray-900 focus:ring-gray-900 sm:text-sm px-3 py-2 border outline-none"
              />
            </div>

            <div>
              <label htmlFor="routingNumber" className="block text-sm font-medium text-gray-700">Routing / IFSC Code</label>
              <input
                type="text" name="routingNumber" id="routingNumber"
                value={formData.routingNumber || ''} onChange={handleChange}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-gray-900 focus:ring-gray-900 sm:text-sm px-3 py-2 border outline-none"
              />
            </div>
            
            <div>
              <label htmlFor="swiftCode" className="block text-sm font-medium text-gray-700">SWIFT / BIC Code (Optional)</label>
              <input
                type="text" name="swiftCode" id="swiftCode"
                value={formData.swiftCode || ''} onChange={handleChange}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-gray-900 focus:ring-gray-900 sm:text-sm px-3 py-2 border outline-none"
              />
            </div>
          </div>
        </div>

        <div className="bg-gray-50 px-4 py-4 sm:px-6 flex items-center justify-end space-x-3 border-t border-gray-100">
          {isSaved && <span className="text-sm text-emerald-600 font-medium">Settings saved successfully!</span>}
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex justify-center rounded-md border border-transparent bg-gray-900 py-2.5 px-6 text-sm font-medium text-white shadow-sm hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:ring-offset-2"
          >
            <Save className="h-4 w-4 mr-2" />
            Save Profile
          </button>
        </div>
      </div>
    </div>
  );
}
