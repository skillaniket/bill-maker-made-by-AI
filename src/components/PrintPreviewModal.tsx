import { useEffect, useState } from 'react';
import { Download, ExternalLink, Printer, Share2, X } from 'lucide-react';
import type { InvoiceDraft, InvoiceTotals, PrintFormat } from '../types/invoice';
import { buildPrintableInvoiceHtml } from '../utils/printHtml';
import { InvoicePreview } from './InvoicePreview';

interface PrintPreviewModalProps {
  draft: InvoiceDraft;
  totals: InvoiceTotals;
  format: PrintFormat;
  onChangeFormat: (format: PrintFormat) => void;
  onPrintNow: () => void;
  onShareWhatsApp: () => void;
  onClose: () => void;
}

export function PrintPreviewModal({
  draft,
  totals,
  format,
  onChangeFormat,
  onPrintNow,
  onShareWhatsApp,
  onClose,
}: PrintPreviewModalProps) {
  const [isEmbedded, setIsEmbedded] = useState(false);
  const [printHint, setPrintHint] = useState<string | null>(null);

  useEffect(() => {
    try {
      setIsEmbedded(window.self !== window.top);
    } catch {
      setIsEmbedded(true);
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handlePrintClick = () => {
    onPrintNow();
    if (isEmbedded) {
      setPrintHint(
        'If your browser preview blocks the system print dialog, click "Download Bill" or open the app in a full browser tab.'
      );
    }
  };

  const handleDownloadPrintable = () => {
    const html = buildPrintableInvoiceHtml(draft, totals, format);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const safeInvoice = draft.invoiceNumber.replace(/[^a-zA-Z0-9_-]/g, '_') || 'invoice';
    link.href = url;
    link.download = `${safeInvoice}-${format}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setPrintHint('Downloaded printable bill file — open it in any browser to print directly.');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="print-preview-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0F172A]/55 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full sm:max-w-3xl bg-white rounded-t-2xl sm:rounded-xl border border-[#E4E7EC] shadow-xl overflow-hidden max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-[#EEF2F6]">
          <div>
            <h2 id="print-preview-modal-title" className="text-base font-semibold text-[#0F172A]">
              Print Preview · {draft.invoiceNumber}
            </h2>
            <p className="text-xs text-[#526071] mt-0.5">
              Choose paper size, print directly, or download a printable bill
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div
              role="group"
              aria-label="Modal print paper format"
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
                  onClick={() => onChangeFormat(opt.id)}
                  aria-pressed={format === opt.id}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    format === opt.id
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
              onClick={onClose}
              aria-label="Close print preview"
              className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg text-[#526071] hover:text-[#0F172A] hover:bg-[#F1F5F9]"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Optional embedded-preview notice */}
        {(isEmbedded || printHint) && (
          <div className="px-5 py-2.5 bg-[#FFFBEB] border-b border-[#FDE68A] flex flex-wrap items-center justify-between gap-2 text-xs text-[#92400E]">
            <span>
              {printHint ??
                'Embedded preview can block the browser print dialog. Use Print Now in a full tab, or Download Bill to print anywhere.'}
            </span>
            {isEmbedded && typeof window !== 'undefined' && (
              <a
                href={window.location.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-[#0F172A] underline underline-offset-2 whitespace-nowrap shrink-0"
              >
                <span>Open Full Tab</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            )}
          </div>
        )}

        {/* Print Sheet Canvas */}
        <div className="p-4 sm:p-6 bg-[#F1F5F9] overflow-y-auto flex-1">
          <div className="mx-auto max-w-[680px]">
            <InvoicePreview draft={draft} totals={totals} format={format} />
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-3.5 bg-white border-t border-[#EEF2F6] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={onShareWhatsApp}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 text-sm font-semibold text-[#15803D] bg-[#F0FDF4] hover:bg-[#DCFCE7] border border-[#BBF7D0] rounded-lg transition-colors whitespace-nowrap"
          >
            <Share2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Share on WhatsApp</span>
          </button>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <button
              type="button"
              onClick={handleDownloadPrintable}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 text-sm font-medium text-[#0F172A] bg-white hover:bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg transition-colors whitespace-nowrap"
            >
              <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Download Bill</span>
            </button>

            <button
              type="button"
              onClick={handlePrintClick}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2 text-sm font-semibold text-white bg-[#0D7A5F] hover:bg-[#095E49] rounded-lg transition-colors whitespace-nowrap"
            >
              <Printer className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                Print Now ({format === 'a4' ? 'A4' : format.replace('thermal-', '') + 'mm'})
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
