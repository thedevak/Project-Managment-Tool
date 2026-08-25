import React from 'react';
import { useAppContext } from '../context/AppContext';
import { Plus, Mail, Phone, Building2 } from 'lucide-react';
import { formatDate } from '../lib/utils';

export default function ClientsView() {
  const { clients } = useAppContext();

  return (
    <div className="space-y-6 max-w-7xl mx-auto h-full flex flex-col">
      <div className="sm:flex sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Clients</h1>
          <p className="mt-1 text-sm text-gray-500">Manage your client roster and contact information.</p>
        </div>
        <div className="mt-4 sm:mt-0">
          <button
            type="button"
            className="inline-flex items-center rounded-md bg-gray-900 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-gray-800"
          >
            <Plus className="-ml-0.5 mr-1.5 h-5 w-5" aria-hidden="true" />
            New Client
          </button>
        </div>
      </div>

      <div className="bg-white shadow-sm border border-gray-100 rounded-xl overflow-hidden">
        <ul role="list" className="divide-y divide-gray-100">
          {clients.map((client) => (
            <li key={client.id} className="relative flex justify-between gap-x-6 py-5 px-6 hover:bg-gray-50 transition-colors">
              <div className="flex min-w-0 gap-x-4 items-center">
                <div className="h-12 w-12 flex-none rounded-full bg-gray-100 flex items-center justify-center text-gray-500 font-bold text-lg">
                  {client.name.charAt(0)}
                </div>
                <div className="min-w-0 flex-auto">
                  <p className="text-sm font-semibold leading-6 text-gray-900">
                    <a href="#">
                      <span className="absolute inset-x-0 -top-px bottom-0" />
                      {client.name}
                    </a>
                  </p>
                  <div className="mt-1 flex text-xs leading-5 text-gray-500 space-x-4">
                    <span className="flex items-center"><Mail className="h-3.5 w-3.5 mr-1 text-gray-400" /> {client.email}</span>
                    {client.phone && <span className="flex items-center"><Phone className="h-3.5 w-3.5 mr-1 text-gray-400" /> {client.phone}</span>}
                    {client.company && <span className="flex items-center"><Building2 className="h-3.5 w-3.5 mr-1 text-gray-400" /> {client.company}</span>}
                  </div>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-x-4">
                <div className="hidden sm:flex sm:flex-col sm:items-end">
                  <p className="text-sm leading-6 text-gray-900">Added {formatDate(client.createdAt)}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
