import { useRef, useState } from 'react';
import { Check, Download, FileSpreadsheet, Palette, Save, Upload } from 'lucide-react';
import type { CurrencyCode, PrintFormat, SavedInvoice, ShopProfile } from '../types/invoice';
import {
  buildBackupPayload,
  buildSalesCsv,
  parseAndValidateBackup,
  triggerFileDownload,
} from '../utils/backup';
import {
  JAGANNATH_ICON_SAMPLES,
  JagannathLogo,
  type JagannathIconStyle,
} from './JagannathLogo';
import { PWAInstallButton } from './PWAInstallButton';

interface ShopProfileViewProps {
  profile: ShopProfile;
  invoices: SavedInvoice[];
  onSaveProfile: (next: ShopProfile) => void;
  onRestoreBackup: (
    profile: ShopProfile,
    invoices: SavedInvoice[],
    iconStyle?: JagannathIconStyle
  ) => void;
  iconStyle: JagannathIconStyle;
  onSelectIconStyle: (style: JagannathIconStyle) => void;
  onOpenIconSamples: () => void;
}

export function ShopProfileView({
  profile,
  invoices,
  onSaveProfile,
  onRestoreBackup,
  iconStyle,
  onSelectIconStyle,
  onOpenIconSamples,
}: ShopProfileViewProps) {
  const [form, setForm] = useState<ShopProfile>(profile);
  const [saved, setSaved] = useState(false);
  const [backupMessage, setBackupMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleDownloadBackup = () => {
    const payload = buildBackupPayload(profile, invoices, iconStyle);
    const dateStamp = new Date().toISOString().slice(0, 10);
    triggerFileDownload(
      JSON.stringify(payload, null, 2),
      `billdesk-backup-${dateStamp}.json`,
      'application/json'
    );
    setBackupMessage({
      type: 'success',
      text: `Backup saved (${invoices.length} invoices). Keep this file safe on your PC.`,
    });
  };

  const handleExportCsv = () => {
    const csv = buildSalesCsv(invoices);
    const dateStamp = new Date().toISOString().slice(0, 10);
    triggerFileDownload(csv, `billdesk-sales-${dateStamp}.csv`, 'text/csv;charset=utf-8');
    setBackupMessage({
      type: 'success',
      text: `Exported ${invoices.length} invoices as Excel CSV.`,
    });
  };

  const handleRestoreFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const result = parseAndValidateBackup(text);
      if (!result.ok) {
        setBackupMessage({ type: 'error', text: result.error });
        return;
      }
      onRestoreBackup(result.data.profile, result.data.invoices, result.data.iconStyle);
      setForm(result.data.profile);
      setBackupMessage({
        type: 'success',
        text: `Restored shop profile and ${result.data.invoices.length} invoices.`,
      });
    } catch {
      setBackupMessage({ type: 'error', text: 'Could not read the selected backup file.' });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile(form);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <PWAInstallButton variant="section" />

      <section
        aria-labelledby="local-backup-heading"
        className="bg-white border border-[#E4E7EC] rounded-xl p-5 sm:p-6 space-y-4"
      >
        <div className="pb-3.5 border-b border-[#EEF2F6]">
          <h2 id="local-backup-heading" className="text-base font-bold tracking-tight text-[#0F172A]">
            Local Backup &amp; Excel Export
          </h2>
          <p className="text-xs text-[#526071] mt-0.5">
            Save all {invoices.length} local invoices to a file on your computer, restore anytime, or open sales in Microsoft Excel.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <button
            type="button"
            onClick={handleDownloadBackup}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-3.5 py-2 text-xs sm:text-sm font-semibold text-white bg-[#0D7A5F] hover:bg-[#095E49] rounded-lg transition-colors whitespace-nowrap"
          >
            <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Backup Data</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-3.5 py-2 text-xs sm:text-sm font-medium text-[#0F172A] bg-white hover:bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg transition-colors whitespace-nowrap"
          >
            <Upload className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Restore Backup</span>
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={invoices.length === 0}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-3.5 py-2 text-xs sm:text-sm font-medium text-[#0D7A5F] bg-[#ECFDF5] hover:bg-[#D1FAE5] disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap"
          >
            <FileSpreadsheet className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Export CSV</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            aria-label="Upload BillDesk JSON backup file"
            onChange={handleRestoreFile}
            className="hidden"
          />
        </div>

        {backupMessage && (
          <p
            role="status"
            className={`text-xs font-medium rounded-lg px-3 py-2 border ${
              backupMessage.type === 'success'
                ? 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]'
                : 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]'
            }`}
          >
            {backupMessage.text}
          </p>
        )}
      </section>

      <section className="bg-white border border-[#E4E7EC] rounded-xl p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#EEF2F6]">
          <div>
            <h2 className="text-base font-bold tracking-tight text-[#0F172A]">
              Jagannath Ji Icon
            </h2>
            <p className="text-xs text-[#526071] mt-0.5">
              Choose the icon displayed beside BillDesk in the header.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenIconSamples}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0D7A5F] bg-[#E6F4EF] hover:bg-[#D4ECE3] rounded-lg transition-colors shrink-0"
          >
            <Palette className="w-3.5 h-3.5" aria-hidden="true" />
            View Samples
          </button>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 pt-4">
          {JAGANNATH_ICON_SAMPLES.map((sample) => {
            const isSelected = iconStyle === sample.id;
            return (
              <button
                key={sample.id}
                type="button"
                onClick={() => onSelectIconStyle(sample.id)}
                aria-pressed={isSelected}
                className={`flex flex-col items-center gap-2 p-2.5 rounded-xl border transition-all ${
                  isSelected
                    ? 'border-[#0D7A5F] bg-[#F2FBF8] ring-2 ring-[#0D7A5F]/20'
                    : 'border-[#E4E7EC] hover:border-[#0D7A5F]/40 hover:bg-[#FAFBFC]'
                }`}
              >
                <JagannathLogo style={sample.id} className="w-12 h-12" />
                <span className="text-[11px] font-medium text-[#334155] text-center leading-tight">
                  {sample.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-[#E4E7EC] rounded-xl p-5 sm:p-6 space-y-6"
      >
        <div className="pb-4 border-b border-[#EEF2F6]">
          <h1 className="text-xl font-bold tracking-tight text-[#0F172A]">Shop Profile</h1>
          <p className="text-xs sm:text-sm text-[#526071] mt-0.5">
            Default details pre-filled automatically on every new bill and saved in your browser.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label htmlFor="profile-shop-name" className="block text-xs font-medium text-[#334155] mb-1.5">
              Shop Name
            </label>
            <input
              id="profile-shop-name"
              type="text"
              required
              value={form.shopName}
              onChange={(e) => setForm({ ...form, shopName: e.target.value })}
              className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/20 focus:border-[#0D7A5F]"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="profile-address" className="block text-xs font-medium text-[#334155] mb-1.5">
              Address
            </label>
            <textarea
              id="profile-address"
              rows={2}
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full px-3.5 py-2 text-sm bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/20 focus:border-[#0D7A5F]"
            />
          </div>

          <div>
            <label htmlFor="profile-phone" className="block text-xs font-medium text-[#334155] mb-1.5">
              Phone Number
            </label>
            <input
              id="profile-phone"
              type="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full min-h-[44px] px-3.5 py-2 text-sm font-mono bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/20 focus:border-[#0D7A5F]"
            />
          </div>

          <div>
            <label htmlFor="profile-gstin" className="block text-xs font-medium text-[#334155] mb-1.5">
              GSTIN (Optional)
            </label>
            <input
              id="profile-gstin"
              type="text"
              value={form.gstin}
              onChange={(e) => setForm({ ...form, gstin: e.target.value })}
              className="w-full min-h-[44px] px-3.5 py-2 text-sm font-mono bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/20 focus:border-[#0D7A5F]"
            />
          </div>

          <div>
            <label htmlFor="profile-prefix" className="block text-xs font-medium text-[#334155] mb-1.5">
              Invoice Prefix
            </label>
            <input
              id="profile-prefix"
              type="text"
              value={form.invoicePrefix}
              onChange={(e) => setForm({ ...form, invoicePrefix: e.target.value })}
              className="w-full min-h-[44px] px-3.5 py-2 text-sm font-mono bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/20 focus:border-[#0D7A5F]"
            />
          </div>

          <div>
            <label htmlFor="profile-currency" className="block text-xs font-medium text-[#334155] mb-1.5">
              Currency
            </label>
            <select
              id="profile-currency"
              value={form.currency}
              onChange={(e) => setForm({ ...form, currency: e.target.value as CurrencyCode })}
              className="w-full min-h-[44px] px-3 py-2 text-sm bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/20 focus:border-[#0D7A5F]"
            >
              <option value="INR">INR (₹)</option>
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
              <option value="GBP">GBP (£)</option>
            </select>
          </div>

          <div>
            <label htmlFor="profile-print-format" className="block text-xs font-medium text-[#334155] mb-1.5">
              Default Print Format
            </label>
            <select
              id="profile-print-format"
              value={form.defaultPrintFormat}
              onChange={(e) =>
                setForm({ ...form, defaultPrintFormat: e.target.value as PrintFormat })
              }
              className="w-full min-h-[44px] px-3 py-2 text-sm bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/20 focus:border-[#0D7A5F]"
            >
              <option value="a4">A4 Standard Invoice</option>
              <option value="thermal-80">80mm Thermal Receipt</option>
              <option value="thermal-58">58mm Thermal Receipt</option>
            </select>
          </div>

          <div>
            <label htmlFor="profile-gst-rate" className="block text-xs font-medium text-[#334155] mb-1.5">
              Default GST Rate (%)
            </label>
            <input
              id="profile-gst-rate"
              type="number"
              min="0"
              max="100"
              step="0.5"
              value={form.defaultGstRate}
              onChange={(e) =>
                setForm({ ...form, defaultGstRate: e.target.value === '' ? 0 : Number(e.target.value) })
              }
              className="w-full min-h-[44px] px-3.5 py-2 text-sm font-mono tabular-nums bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/20 focus:border-[#0D7A5F]"
            />
          </div>

          <div className="sm:col-span-2 flex items-center justify-between gap-4 pt-1">
            <div>
              <div className="text-xs font-medium text-[#334155]">Enable GST by Default</div>
              <div className="text-xs text-[#64748B]">
                Automatically turn on GST calculation for new invoices
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={form.defaultGstEnabled}
              aria-label="Enable GST by default"
              onClick={() => setForm({ ...form, defaultGstEnabled: !form.defaultGstEnabled })}
              className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${
                form.defaultGstEnabled ? 'bg-[#0D7A5F]' : 'bg-[#CBD5E1]'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 rounded-full bg-white shadow-xs transition-transform ${
                  form.defaultGstEnabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="profile-footer" className="block text-xs font-medium text-[#334155] mb-1.5">
              Default Invoice Footer Note
            </label>
            <textarea
              id="profile-footer"
              rows={2}
              value={form.footerNote}
              onChange={(e) => setForm({ ...form, footerNote: e.target.value })}
              className="w-full px-3.5 py-2 text-sm bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/20 focus:border-[#0D7A5F]"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-[#EEF2F6] flex items-center justify-between gap-4">
          {saved ? (
            <span role="status" className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0D7A5F]">
              <Check className="w-4 h-4" aria-hidden="true" />
              Shop profile saved
            </span>
          ) : (
            <span className="text-xs text-[#64748B]">Stored locally on this device</span>
          )}

          <button
            type="submit"
            className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 text-sm font-semibold text-white bg-[#0D7A5F] hover:bg-[#095E49] rounded-lg transition-colors whitespace-nowrap"
          >
            <Save className="w-4 h-4" aria-hidden="true" />
            <span>Save Defaults</span>
          </button>
        </div>
      </form>
    </div>
  );
}
