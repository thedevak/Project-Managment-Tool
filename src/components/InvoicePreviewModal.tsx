import React, { useRef, useState } from 'react';
import { X, Printer, Download, Loader2 } from 'lucide-react';
import { Invoice, Client, Settings } from '../types';
import { formatCurrency, formatDate } from '../lib/utils';
import { toPng } from 'html-to-image';
import jsPDF from 'jspdf';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  invoice: Invoice | null;
  client: Client | null;
  settings: Settings;
}

export default function InvoicePreviewModal({ isOpen, onClose, invoice, client, settings }: Props) {
  const invoiceRef = useRef<HTMLDivElement>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  if (!isOpen || !invoice) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = async () => {
    if (!invoiceRef.current) return;
    
    try {
      setIsDownloading(true);
      const element = invoiceRef.current;
      
      const a4WidthPx = 794; // Standard A4 width in pixels at 96 DPI
      const a4HeightPx = 1123; // Standard A4 height in pixels at 96 DPI
      
      const imgData = await toPng(element, {
        quality: 1.0,
        pixelRatio: 2,
        skipFonts: false,
        width: a4WidthPx,
        height: a4HeightPx,
        style: {
          width: `${a4WidthPx}px`,
          maxWidth: `${a4WidthPx}px`,
          height: `${a4HeightPx}px`,
          minHeight: `${a4HeightPx}px`,
          margin: '0',
          padding: '0',
          boxShadow: 'none',
          transform: 'none',
          borderRadius: '0',
        }
      });
      
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });
      
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Invoice_${invoice.invoiceNumber}.pdf`);
    } catch (error) {
      console.error('Error generating PDF', error);
      alert('Failed to generate PDF. You can still use the Print option to save as PDF.');
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="print-container fixed inset-0 z-50 flex items-start justify-center p-4 sm:p-6 bg-slate-900/80 backdrop-blur-sm overflow-y-auto">
      {/* Action Bar (Hidden on print) */}
      <div className="print-hidden absolute top-4 right-4 sm:top-6 sm:right-6 flex flex-wrap gap-3 z-50">
        <button
          onClick={handleDownloadPDF}
          disabled={isDownloading}
          className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-md shadow-sm hover:bg-indigo-700 text-sm font-medium transition-colors disabled:opacity-70"
        >
          {isDownloading ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <Download className="w-4 h-4 mr-2" />
          )}
          Download PDF
        </button>
        <button
          onClick={handlePrint}
          className="flex items-center px-4 py-2 bg-white text-slate-900 rounded-md shadow-sm border border-slate-200 hover:bg-slate-50 text-sm font-medium transition-colors"
        >
          <Printer className="w-4 h-4 mr-2" />
          Print
        </button>
        <button
          onClick={onClose}
          className="p-2 bg-white text-slate-500 rounded-md shadow-sm border border-slate-200 hover:bg-slate-50 hover:text-slate-900 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Invoice Document - A4 Aspect Ratio & Sizing */}
      <div 
        ref={invoiceRef}
        className="bg-white rounded-sm shadow-2xl w-full max-w-[210mm] min-h-[297mm] mx-auto relative flex flex-col my-8 sm:mt-16 print:my-0 print:shadow-none print:w-full print:max-w-none print:min-h-0 text-[11pt] overflow-hidden" 
        style={{ WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' }}
      >
        
        {/* Paid Watermark (Only if status is paid) */}
        {invoice.status === 'Paid' && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0 opacity-[0.03] overflow-hidden">
            <div className="text-[150px] font-black uppercase tracking-widest text-slate-900 -rotate-45" style={{ WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' }}>
              PAID
            </div>
          </div>
        )}

        {/* Content Wrapper - Minimalist */}
        <div className="relative z-10 flex-1 flex flex-col p-12 sm:p-16 text-slate-800">
          {/* Header Row */}
          <div className="flex flex-col sm:flex-row justify-between items-start pb-8 border-b border-slate-200 mb-10">
            <div className="flex flex-col max-w-[50%]">
              {settings.logoUrl ? (
                <img src={settings.logoUrl} alt={settings.businessName} className="h-12 w-auto object-contain mb-4" />
              ) : (
                <h2 className="text-2xl font-bold mb-2 text-slate-900 tracking-tight">{settings.businessName}</h2>
              )}
              {settings.address && <p className="text-slate-500 text-sm whitespace-pre-line leading-relaxed">{settings.address}</p>}
              <div className="mt-3 space-y-1 text-sm text-slate-500">
                {settings.email && <p>{settings.email}</p>}
                {settings.phone && <p>{settings.phone}</p>}
                {settings.website && <p>{settings.website}</p>}
                {settings.taxId && <p className="mt-2 text-slate-400">Tax ID: {settings.taxId}</p>}
              </div>
            </div>
            
            <div className="text-left sm:text-right mt-8 sm:mt-0 flex flex-col items-start sm:items-end">
              <h1 className="text-4xl font-light tracking-widest uppercase mb-2 text-slate-300">Invoice</h1>
              <div className="flex items-center gap-3">
                <p className="text-slate-900 font-medium text-lg">#{invoice.invoiceNumber}</p>
                <span className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider border"
                  style={{
                    backgroundColor: invoice.status === 'Paid' ? '#f0fdf4' : invoice.status === 'Overdue' ? '#fef2f2' : invoice.status === 'Sent' ? '#eff6ff' : '#f9fafb',
                    color: invoice.status === 'Paid' ? '#166534' : invoice.status === 'Overdue' ? '#991b1b' : invoice.status === 'Sent' ? '#1e40af' : '#374151',
                    borderColor: invoice.status === 'Paid' ? '#bbf7d0' : invoice.status === 'Overdue' ? '#fecaca' : invoice.status === 'Sent' ? '#bfdbfe' : '#e5e7eb',
                    WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact'
                  }}>
                  {invoice.status}
                </span>
              </div>
              
              <div className="mt-6 text-sm grid grid-cols-2 gap-x-6 gap-y-2 text-right">
                <span className="text-slate-400 uppercase tracking-wider text-xs font-semibold self-center">Issue Date</span>
                <span className="font-medium text-slate-800">{formatDate(invoice.issueDate)}</span>
                
                <span className="text-slate-400 uppercase tracking-wider text-xs font-semibold self-center">Due Date</span>
                <span className="font-medium text-slate-800">{formatDate(invoice.dueDate)}</span>
              </div>
            </div>
          </div>

          {/* Bill To Section */}
          <div className="mb-10">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Bill To</h3>
            <p className="text-lg font-bold text-slate-900 mb-1">{client?.name || 'Unknown Client'}</p>
            {client?.company && <p className="text-slate-600 font-medium">{client.company}</p>}
            {(client?.email || client?.phone) && (
              <div className="mt-2 flex flex-col space-y-1 text-sm text-slate-500">
                {client?.email && <p>{client.email}</p>}
                {client?.phone && <p>{client.phone}</p>}
              </div>
            )}
          </div>

          {/* Line Items */}
          <div className="mb-8 flex-1">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="py-3 px-2 text-xs font-bold text-slate-400 uppercase tracking-wider">Description</th>
                  <th className="py-3 px-2 text-xs font-bold text-slate-400 uppercase tracking-wider text-right w-24">Qty</th>
                  <th className="py-3 px-2 text-xs font-bold text-slate-400 uppercase tracking-wider text-right w-32">Rate</th>
                  <th className="py-3 px-2 text-xs font-bold text-slate-400 uppercase tracking-wider text-right w-32">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {invoice.items.map((item, index) => (
                  <tr key={item.id || index}>
                    <td className="py-4 px-2 text-slate-800 font-medium">{item.description}</td>
                    <td className="py-4 px-2 text-right text-slate-600">{item.quantity}</td>
                    <td className="py-4 px-2 text-right text-slate-600">{formatCurrency(item.rate, settings.currency)}</td>
                    <td className="py-4 px-2 text-right font-medium text-slate-800">{formatCurrency(item.quantity * item.rate, settings.currency)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Footer Area: Totals & Info */}
          <div className="grid grid-cols-2 gap-12 mt-auto">
            {/* Payment Info */}
            <div className="flex flex-col justify-end">
              {(settings.bankName || settings.accountNumber || invoice.notes) ? (
                <div className="text-sm text-slate-600 space-y-6">
                  {(settings.bankName || settings.accountNumber) && (
                    <div>
                      <h3 className="font-bold text-slate-400 mb-3 uppercase text-xs tracking-widest">
                        Payment Information
                      </h3>
                      <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-xs">
                        {settings.bankName && <><span className="text-slate-400">Bank</span><span className="font-medium text-slate-800">{settings.bankName}</span></>}
                        {settings.accountName && <><span className="text-slate-400">Account Name</span><span className="font-medium text-slate-800">{settings.accountName}</span></>}
                        {settings.accountNumber && <><span className="text-slate-400">Account No</span><span className="font-medium text-slate-800">{settings.accountNumber}</span></>}
                        {settings.routingNumber && <><span className="text-slate-400">Routing/IFSC</span><span className="font-medium text-slate-800">{settings.routingNumber}</span></>}
                        {settings.swiftCode && <><span className="text-slate-400">SWIFT</span><span className="font-medium text-slate-800">{settings.swiftCode}</span></>}
                      </div>
                    </div>
                  )}
                  {invoice.notes && (
                    <div className="pt-4 border-t border-slate-100">
                      <h3 className="font-bold text-slate-400 mb-2 uppercase text-xs tracking-widest">Notes & Terms</h3>
                      <p className="whitespace-pre-line text-slate-500 leading-relaxed text-xs">{invoice.notes}</p>
                    </div>
                  )}
                </div>
              ) : <div />}
            </div>

            {/* Totals */}
            <div className="space-y-2 text-sm pt-4">
              <div className="flex justify-between text-slate-500 px-2 py-1">
                <span>Subtotal</span>
                <span className="font-medium text-slate-800">{formatCurrency(invoice.subtotal, settings.currency)}</span>
              </div>
              <div className="flex justify-between text-slate-500 px-2 py-1">
                <span>Tax</span>
                <span className="font-medium text-slate-800">{formatCurrency(invoice.tax, settings.currency)}</span>
              </div>
              <div className="flex justify-between items-center text-xl font-bold text-slate-900 border-t-2 border-slate-900 mt-4 pt-4 px-2" style={{ WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' }}>
                <span>Total Due</span>
                <span>{formatCurrency(invoice.total, settings.currency)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
