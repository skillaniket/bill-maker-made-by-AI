import { useMemo, useState } from 'react';
import {
  CopyPlus,
  Download,
  Eye,
  FilePlus2,
  Printer,
  Search,
  Share2,
  Trash2,
  X,
} from 'lucide-react';
import type { CurrencyCode, PrintFormat, SavedInvoice } from '../types/invoice';
import { buildSalesCsv, triggerFileDownload } from '../utils/backup';
import { formatCurrency, formatInvoiceDate } from '../utils/billing';
import { InvoicePreview } from './InvoicePreview';

interface SalesHistoryProps {
  invoices: SavedInvoice[];
  defaultCurrency: CurrencyCode;
  defaultPrintFormat: PrintFormat;
  onCreateNew: () => void;
  onPrintInvoice: (invoice: SavedInvoice, format: PrintFormat) => void;
  onShareWhatsApp: (invoice: SavedInvoice) => void;
  onLoadIntoEditor: (invoice: SavedInvoice) => void;
  onDeleteInvoice: (id: string) => void;
}

type HistoryFilter = 'all' | 'courier' | 'gst' | 'non-gst';

export function SalesHistory({
  invoices,
  defaultCurrency,
  defaultPrintFormat,
  onCreateNew,
  onPrintInvoice,
  onShareWhatsApp,
  onLoadIntoEditor,
  onDeleteInvoice,
}: SalesHistoryProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<HistoryFilter>('all');
  const [inspectingInvoice, setInspectingInvoice] = useState<SavedInvoice | null>(null);
  const [inspectFormat, setInspectFormat] = useState<PrintFormat>(defaultPrintFormat);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const todayISO = new Date().toISOString().slice(0, 10);

  const metrics = useMemo(() => {
    const totalRevenue = invoices.reduce((sum, inv) => sum + inv.totals.grandTotal, 0);
    const todayRevenue = invoices
      .filter((inv) => inv.dateISO === todayISO)
      .reduce((sum, inv) => sum + inv.totals.grandTotal, 0);
    const avgBill = invoices.length > 0 ? totalRevenue / invoices.length : 0;
    const gstBillsCount = invoices.filter((inv) => inv.gstEnabled).length;

    return {
      totalRevenue,
      todayRevenue,
      avgBill,
      gstBillsCount,
    };
  }, [invoices, todayISO]);

  const filteredInvoices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return invoices.filter((inv) => {
      if (filter === 'courier' && inv.billType !== 'courier') return false;
      if (filter === 'gst' && !inv.gstEnabled) return false;
      if (filter === 'non-gst' && inv.gstEnabled) return false;
      if (!q) return true;

      const matchesInvoice = inv.invoiceNumber.toLowerCase().includes(q);
      const matchesCustomer = inv.customerName.toLowerCase().includes(q);
      const matchesItem = inv.items.some((item) => item.name.toLowerCase().includes(q));
      const matchesPayment = inv.paymentMethod.toLowerCase().includes(q);
      const matchesCourier =
        inv.billType === 'courier' &&
        Boolean(
          inv.courier?.trackingNumber.toLowerCase().includes(q) ||
            inv.courier?.courierPartner.toLowerCase().includes(q) ||
            inv.courier?.receiverName.toLowerCase().includes(q)
        );
      return (
        matchesInvoice || matchesCustomer || matchesItem || matchesPayment || matchesCourier
      );
    });
  }, [invoices, searchQuery, filter]);

  const primaryCurrency = invoices[0]?.currency ?? defaultCurrency;

  return (
    <div className="space-y-6">
      {/* Summary Header & Metrics Strip */}
      <section className="bg-white border border-[#E4E7EC] rounded-xl p-5 sm:p-6">
        <div className="pb-5 border-b border-[#EEF2F6] flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-[#0F172A]">Sales History</h1>
            <p className="text-xs sm:text-sm text-[#526071] mt-0.5">
              Invoices saved locally in this browser · Ready to reprint or share anytime
            </p>
          </div>
          <button
            type="button"
            disabled={invoices.length === 0}
            onClick={() => {
              const csv = buildSalesCsv(invoices);
              const dateStamp = new Date().toISOString().slice(0, 10);
              triggerFileDownload(csv, `billdesk-sales-${dateStamp}.csv`, 'text/csv;charset=utf-8');
            }}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 text-xs font-semibold text-[#0D7A5F] bg-[#ECFDF5] hover:bg-[#D1FAE5] disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Export CSV</span>
          </button>
        </div>

        <div className="mt-5 grid grid-cols-2 lg:grid-cols-4 gap-5">
          <div>
            <div className="text-xs text-[#526071]">Total Sales</div>
            <div
              data-testid="history-total-sales"
              className="mt-1 text-xl sm:text-2xl font-mono font-bold tabular-nums text-[#0F172A]"
            >
              {formatCurrency(metrics.totalRevenue, primaryCurrency)}
            </div>
            <div className="mt-0.5 text-xs text-[#64748B]">
              {invoices.length} {invoices.length === 1 ? 'invoice' : 'invoices'} saved
            </div>
          </div>

          <div>
            <div className="text-xs text-[#526071]">Today&apos;s Revenue</div>
            <div className="mt-1 text-xl sm:text-2xl font-mono font-bold tabular-nums text-[#0F172A]">
              {formatCurrency(metrics.todayRevenue, primaryCurrency)}
            </div>
            <div className="mt-0.5 text-xs text-[#64748B] font-mono">{todayISO}</div>
          </div>

          <div>
            <div className="text-xs text-[#526071]">Average Bill</div>
            <div className="mt-1 text-xl sm:text-2xl font-mono font-bold tabular-nums text-[#0F172A]">
              {formatCurrency(metrics.avgBill, primaryCurrency)}
            </div>
            <div className="mt-0.5 text-xs text-[#64748B]">Per transaction</div>
          </div>

          <div>
            <div className="text-xs text-[#526071]">GST Bills</div>
            <div className="mt-1 text-xl sm:text-2xl font-mono font-bold tabular-nums text-[#0F172A]">
              {metrics.gstBillsCount}
            </div>
            <div className="mt-0.5 text-xs text-[#64748B]">
              {invoices.length - metrics.gstBillsCount} non-GST
            </div>
          </div>
        </div>
      </section>

      {/* Search, Filter & Table */}
      <section className="bg-white border border-[#E4E7EC] rounded-xl overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-[#EEF2F6] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search
              className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <label htmlFor="history-search" className="sr-only">
              Search invoices by number, customer, or item
            </label>
            <input
              id="history-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search invoice #, customer, AWB, or item..."
              className="w-full min-h-[42px] pl-10 pr-3.5 py-2 text-sm bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/20 focus:border-[#0D7A5F]"
            />
          </div>

          <div
            role="group"
            aria-label="Filter invoices"
            className="inline-flex items-center p-1 bg-[#F1F5F9] rounded-lg self-start sm:self-auto overflow-x-auto max-w-full"
          >
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'courier', label: 'Courier' },
                { id: 'gst', label: 'GST Bills' },
                { id: 'non-gst', label: 'Non-GST' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                aria-pressed={filter === tab.id}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  filter === tab.id
                    ? 'bg-white text-[#0F172A] shadow-xs'
                    : 'text-[#526071] hover:text-[#0F172A]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {invoices.length === 0 ? (
          <div className="py-14 px-6 text-center">
            <h2 className="text-base font-semibold text-[#0F172A]">No saved invoices yet</h2>
            <p className="text-sm text-[#526071] mt-1 max-w-sm mx-auto">
              Every bill you generate or save is stored locally in this browser for instant reprinting and sales tracking.
            </p>
            <button
              type="button"
              onClick={onCreateNew}
              className="mt-5 inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 text-sm font-medium text-white bg-[#0D7A5F] hover:bg-[#095E49] rounded-lg transition-colors"
            >
              <FilePlus2 className="w-4 h-4" aria-hidden="true" />
              <span>Create First Invoice</span>
            </button>
          </div>
        ) : filteredInvoices.length === 0 ? (
          <div className="py-12 px-6 text-center">
            <h2 className="text-sm font-semibold text-[#0F172A]">No matching invoices</h2>
            <p className="text-xs text-[#526071] mt-1">
              Try a different customer name, invoice number, or clear your filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setFilter('all');
              }}
              className="mt-4 inline-flex items-center min-h-[40px] px-4 py-2 text-xs font-medium text-[#0D7A5F] bg-[#ECFDF5] hover:bg-[#D1FAE5] rounded-lg transition-colors"
            >
              Reset Search &amp; Filter
            </button>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="border-b border-[#EEF2F6] text-xs font-medium text-[#526071] bg-[#FAFBFC]">
                    <th className="py-3 pl-5 pr-3 text-left">Invoice #</th>
                    <th className="py-3 px-3 text-left">Date</th>
                    <th className="py-3 px-3 text-left">Customer</th>
                    <th className="py-3 px-3 text-left">Details</th>
                    <th className="py-3 px-3 text-right">Total</th>
                    <th className="py-3 pl-3 pr-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF2F6]">
                  {filteredInvoices.map((inv) => {
                    const customerLabel = inv.customerName.trim() || 'Walk-in Customer';
                    const isDeleting = confirmDeleteId === inv.id;

                    return (
                      <tr key={inv.id} className="hover:bg-[#FAFBFC] transition-colors">
                        <td className="py-3.5 pl-5 pr-3 font-mono font-semibold text-[#0F172A] tabular-nums whitespace-nowrap">
                          {inv.invoiceNumber}
                        </td>
                        <td className="py-3.5 px-3 text-xs text-[#526071] font-mono tabular-nums whitespace-nowrap">
                          {formatInvoiceDate(inv.dateISO)}
                        </td>
                        <td className="py-3.5 px-3">
                          <div className="font-medium text-[#0F172A] flex items-center gap-1.5">
                            <span>{customerLabel}</span>
                            {inv.billType === 'courier' && (
                              <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#ECFDF5] text-[#0D7A5F]">
                                Courier
                              </span>
                            )}
                          </div>
                          {inv.billType === 'courier' && inv.courier?.receiverName.trim() ? (
                            <div className="text-xs text-[#64748B]">
                              To: {inv.courier.receiverName.trim()}
                              {inv.courier.trackingNumber.trim()
                                ? ` · AWB ${inv.courier.trackingNumber.trim()}`
                                : ''}
                            </div>
                          ) : (
                            inv.customerPhone && (
                              <div className="text-xs font-mono text-[#64748B]">{inv.customerPhone}</div>
                            )
                          )}
                        </td>
                        <td className="py-3.5 px-3 text-xs text-[#526071]">
                          <span>
                            {inv.items.length} {inv.items.length === 1 ? 'item' : 'items'}
                          </span>
                          <span aria-hidden="true" className="mx-1.5">
                            ·
                          </span>
                          <span>{inv.paymentMethod}</span>
                          <span aria-hidden="true" className="mx-1.5">
                            ·
                          </span>
                          <span>{inv.gstEnabled ? `GST ${inv.gstRate}%` : 'Non-GST'}</span>
                        </td>
                        <td className="py-3.5 px-3 text-right font-mono font-semibold text-[#0F172A] tabular-nums whitespace-nowrap">
                          {formatCurrency(inv.totals.grandTotal, inv.currency)}
                        </td>
                        <td className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap">
                          {isDeleting ? (
                            <div className="inline-flex items-center gap-2">
                              <span className="text-xs text-[#DC2626] font-medium">Delete?</span>
                              <button
                                type="button"
                                onClick={() => {
                                  onDeleteInvoice(inv.id);
                                  setConfirmDeleteId(null);
                                }}
                                className="px-2.5 py-1.5 text-xs font-semibold text-white bg-[#DC2626] hover:bg-[#B91C1C] rounded-md"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2.5 py-1.5 text-xs font-medium text-[#334155] bg-[#F1F5F9] hover:bg-[#E2E8F0] rounded-md"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => {
                                  setInspectFormat(defaultPrintFormat);
                                  setInspectingInvoice(inv);
                                }}
                                aria-label={`View and print ${inv.invoiceNumber}`}
                                className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-lg text-[#334155] hover:text-[#0F172A] hover:bg-[#F1F5F9] transition-colors"
                              >
                                <Eye className="w-4 h-4" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onShareWhatsApp(inv)}
                                aria-label={`Share ${inv.invoiceNumber} on WhatsApp`}
                                className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-lg text-[#15803D] hover:bg-[#F0FDF4] transition-colors"
                              >
                                <Share2 className="w-4 h-4" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onLoadIntoEditor(inv)}
                                aria-label={`Duplicate ${inv.invoiceNumber} into editor`}
                                className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-lg text-[#334155] hover:text-[#0F172A] hover:bg-[#F1F5F9] transition-colors"
                              >
                                <CopyPlus className="w-4 h-4" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(inv.id)}
                                aria-label={`Delete ${inv.invoiceNumber}`}
                                className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-lg text-[#64748B] hover:text-[#DC2626] hover:bg-[#FEF2F2] transition-colors"
                              >
                                <Trash2 className="w-4 h-4" aria-hidden="true" />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile List Rows */}
            <div className="md:hidden divide-y divide-[#EEF2F6]">
              {filteredInvoices.map((inv) => {
                const customerLabel = inv.customerName.trim() || 'Walk-in Customer';
                const isDeleting = confirmDeleteId === inv.id;

                return (
                  <div key={inv.id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="font-semibold text-sm text-[#0F172A] truncate flex items-center gap-1.5">
                          <span className="truncate">{customerLabel}</span>
                          {inv.billType === 'courier' && (
                            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#ECFDF5] text-[#0D7A5F] shrink-0">
                              Courier
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-[#526071] mt-0.5 flex flex-wrap items-center gap-x-1.5">
                          <span className="font-mono">{inv.invoiceNumber}</span>
                          <span aria-hidden="true">·</span>
                          <span>{formatInvoiceDate(inv.dateISO)}</span>
                          {inv.billType === 'courier' && inv.courier?.trackingNumber.trim() && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono">AWB {inv.courier.trackingNumber.trim()}</span>
                            </>
                          )}
                          <span aria-hidden="true">·</span>
                          <span>{inv.gstEnabled ? `GST ${inv.gstRate}%` : 'Non-GST'}</span>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="font-mono font-bold text-sm text-[#0F172A] tabular-nums">
                          {formatCurrency(inv.totals.grandTotal, inv.currency)}
                        </div>
                        <div className="text-xs text-[#64748B]">
                          {inv.items.length} {inv.items.length === 1 ? 'item' : 'items'} · {inv.paymentMethod}
                        </div>
                      </div>
                    </div>

                    {isDeleting ? (
                      <div className="flex items-center justify-between gap-2 pt-1">
                        <span className="text-xs font-medium text-[#DC2626]">
                          Delete {inv.invoiceNumber}?
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteInvoice(inv.id);
                              setConfirmDeleteId(null);
                            }}
                            className="min-h-[40px] px-3.5 text-xs font-semibold text-white bg-[#DC2626] rounded-lg"
                          >
                            Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="min-h-[40px] px-3.5 text-xs font-medium text-[#334155] bg-[#F1F5F9] rounded-lg"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="grid grid-cols-4 gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            setInspectFormat(defaultPrintFormat);
                            setInspectingInvoice(inv);
                          }}
                          className="min-h-[42px] inline-flex items-center justify-center gap-1 text-xs font-medium text-[#0F172A] bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg"
                        >
                          <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>View</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onShareWhatsApp(inv)}
                          className="min-h-[42px] inline-flex items-center justify-center gap-1 text-xs font-medium text-[#15803D] bg-[#F0FDF4] border border-[#BBF7D0] rounded-lg"
                        >
                          <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Share</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onLoadIntoEditor(inv)}
                          className="min-h-[42px] inline-flex items-center justify-center gap-1 text-xs font-medium text-[#334155] bg-white border border-[#E2E8F0] rounded-lg"
                        >
                          <CopyPlus className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Reuse</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(inv.id)}
                          aria-label={`Delete ${inv.invoiceNumber}`}
                          className="min-h-[42px] inline-flex items-center justify-center text-xs font-medium text-[#DC2626] bg-white border border-[#FECACA] rounded-lg"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}
      </section>

      {/* View & Reprint Modal */}
      {inspectingInvoice && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="inspect-invoice-title"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0F172A]/50 backdrop-blur-[2px] p-0 sm:p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setInspectingInvoice(null);
          }}
        >
          <div className="w-full sm:max-w-2xl bg-white rounded-t-2xl sm:rounded-xl border border-[#E4E7EC] shadow-lg overflow-hidden max-h-[90vh] flex flex-col">
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-[#EEF2F6]">
              <div>
                <h2 id="inspect-invoice-title" className="text-base font-semibold text-[#0F172A]">
                  Invoice {inspectingInvoice.invoiceNumber}
                </h2>
                <p className="text-xs text-[#526071] mt-0.5">
                  {inspectingInvoice.customerName || 'Walk-in Customer'} ·{' '}
                  {formatInvoiceDate(inspectingInvoice.dateISO)}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <div
                  role="group"
                  aria-label="Reprint paper format"
                  className="inline-flex items-center p-1 bg-[#F1F5F9] rounded-lg"
                >
                  {(
                    [
                      { id: 'a4', label: 'A4' },
                      { id: 'thermal-80', label: '80mm' },
                      { id: 'thermal-58', label: '58mm' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setInspectFormat(opt.id)}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                        inspectFormat === opt.id
                          ? 'bg-white text-[#0F172A] shadow-xs'
                          : 'text-[#526071] hover:text-[#0F172A]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setInspectingInvoice(null)}
                  aria-label="Close invoice preview"
                  className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg text-[#526071] hover:text-[#0F172A] hover:bg-[#F1F5F9]"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="p-4 sm:p-5 bg-[#F7F8FA] overflow-y-auto flex-1">
              <InvoicePreview
                draft={inspectingInvoice}
                totals={inspectingInvoice.totals}
                format={inspectFormat}
              />
            </div>

            <div className="px-5 py-3.5 bg-white border-t border-[#EEF2F6] flex flex-wrap items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => onShareWhatsApp(inspectingInvoice)}
                className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 text-sm font-medium text-[#15803D] bg-[#F0FDF4] hover:bg-[#DCFCE7] border border-[#BBF7D0] rounded-lg transition-colors"
              >
                <Share2 className="w-4 h-4" aria-hidden="true" />
                <span>WhatsApp</span>
              </button>
              <button
                type="button"
                onClick={() => onPrintInvoice(inspectingInvoice, inspectFormat)}
                className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 text-sm font-semibold text-white bg-[#0D7A5F] hover:bg-[#095E49] rounded-lg transition-colors"
              >
                <Printer className="w-4 h-4" aria-hidden="true" />
                <span>Print ({inspectFormat === 'a4' ? 'A4' : inspectFormat.replace('thermal-', '') + 'mm'})</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
