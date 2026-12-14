import { useEffect, useState } from 'react';
import { Check, Copy, ExternalLink, X } from 'lucide-react';
import type { InvoiceDraft, InvoiceTotals } from '../types/invoice';
import { buildWhatsAppUrl, formatWhatsAppMessage } from '../utils/billing';

interface WhatsAppModalProps {
  draft: InvoiceDraft;
  totals: InvoiceTotals;
  onClose: () => void;
}

export function WhatsAppModal({ draft, totals, onClose }: WhatsAppModalProps) {
  const [phone, setPhone] = useState(draft.customerPhone);
  const [copied, setCopied] = useState(false);

  const message = formatWhatsAppMessage(draft, totals);
  const whatsappUrl = buildWhatsAppUrl(message, phone);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback when restricted
      const textarea = document.createElement('textarea');
      textarea.value = message;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="whatsapp-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0F172A]/50 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full sm:max-w-lg bg-white rounded-t-2xl sm:rounded-xl border border-[#E4E7EC] shadow-lg overflow-hidden">
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-[#EEF2F6]">
          <div>
            <h2 id="whatsapp-modal-title" className="text-base font-semibold text-[#0F172A]">
              Share Invoice on WhatsApp
            </h2>
            <p className="text-xs text-[#526071] mt-0.5">
              Send a formatted bill summary directly to your customer
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close WhatsApp share dialog"
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg text-[#526071] hover:text-[#0F172A] hover:bg-[#F1F5F9] transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
          <div>
            <label
              htmlFor="wa-recipient-phone"
              className="block text-xs font-medium text-[#334155] mb-1.5"
            >
              Customer WhatsApp Number (with country code, optional)
            </label>
            <input
              id="wa-recipient-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g. 919845022190"
              className="w-full min-h-[44px] px-3.5 py-2 text-sm font-mono bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/20 focus:border-[#0D7A5F]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-medium text-[#334155]">Message Summary</span>
              <span className="text-xs text-[#64748B] font-mono tabular-nums">
                {draft.invoiceNumber}
              </span>
            </div>
            <pre
              data-testid="whatsapp-message-preview"
              className="p-3.5 bg-[#F7F8FA] border border-[#E4E7EC] rounded-lg text-xs font-mono text-[#0F172A] whitespace-pre-wrap break-words leading-relaxed max-h-60 overflow-y-auto"
            >
              {message}
            </pre>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-2 min-h-[46px] px-4 py-2.5 text-sm font-semibold text-white bg-[#15803D] hover:bg-[#166534] rounded-lg transition-colors whitespace-nowrap"
            >
              <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Open in WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center justify-center gap-2 min-h-[46px] px-4 py-2.5 text-sm font-medium text-[#0F172A] bg-white hover:bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg transition-colors whitespace-nowrap"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-[#0D7A5F] shrink-0" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Copy Text</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
