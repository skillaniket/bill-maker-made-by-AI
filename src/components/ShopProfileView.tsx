import { useState } from 'react';
import { Check, Save } from 'lucide-react';
import type { CurrencyCode, PrintFormat, ShopProfile } from '../types/invoice';
import { PWAInstallButton } from './PWAInstallButton';

interface ShopProfileViewProps {
  profile: ShopProfile;
  onSaveProfile: (next: ShopProfile) => void;
}

export function ShopProfileView({ profile, onSaveProfile }: ShopProfileViewProps) {
  const [form, setForm] = useState<ShopProfile>(profile);
  const [saved, setSaved] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile(form);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <PWAInstallButton variant="section" />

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
