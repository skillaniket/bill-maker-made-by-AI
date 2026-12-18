import { Package, Plus, Printer, ReceiptText, Save, Share2, Trash2 } from 'lucide-react';
import type {
  AdjustmentType,
  BillType,
  CourierDetails,
  CourierService,
  InvoiceDraft,
  InvoiceItem,
  InvoiceTotals,
  PackageType,
  PaymentMethod,
  PrintFormat,
  ValidationErrors,
} from '../types/invoice';
import {
  calculateLineItem,
  createDefaultCourierDetails,
  formatCurrency,
  getCurrencySymbol,
} from '../utils/billing';
import { InvoicePreview } from './InvoicePreview';

interface InvoiceEditorProps {
  draft: InvoiceDraft;
  totals: InvoiceTotals;
  printFormat: PrintFormat;
  errors: ValidationErrors;
  savedBanner: string | null;
  onChangeDraft: (updater: (prev: InvoiceDraft) => InvoiceDraft) => void;
  onChangePrintFormat: (format: PrintFormat) => void;
  onAddItem: () => void;
  onUpdateItem: (id: string, patch: Partial<InvoiceItem>) => void;
  onRemoveItem: (id: string) => void;
  onSaveOnly: () => void;
  onGenerateAndPrint: () => void;
  onOpenWhatsApp: () => void;
}

const GST_PRESETS = [5, 12, 18, 28];
const PAYMENT_METHODS: PaymentMethod[] = ['Cash', 'UPI', 'Card', 'Bank Transfer'];
const COURIER_PARTNERS = [
  'DTDC',
  'Blue Dart',
  'Delhivery',
  'India Post',
  'Professional',
  'Trackon',
  'FedEx',
  'Other',
];
const PACKAGE_TYPES: PackageType[] = ['Document', 'Parcel', 'Box', 'Fragile'];
const SERVICE_TYPES: CourierService[] = ['Standard', 'Express', 'Next Day', 'COD'];

export function InvoiceEditor({
  draft,
  totals,
  printFormat,
  errors,
  savedBanner,
  onChangeDraft,
  onChangePrintFormat,
  onAddItem,
  onUpdateItem,
  onRemoveItem,
  onSaveOnly,
  onGenerateAndPrint,
  onOpenWhatsApp,
}: InvoiceEditorProps) {
  const currencySymbol = getCurrencySymbol(draft.currency);
  const isCourier = draft.billType === 'courier';
  const courier = draft.courier ?? createDefaultCourierDetails();

  const handleField = <K extends keyof InvoiceDraft>(key: K, value: InvoiceDraft[K]) => {
    onChangeDraft((prev) => ({ ...prev, [key]: value }));
  };

  const handleCourierField = <K extends keyof CourierDetails>(
    key: K,
    value: CourierDetails[K]
  ) => {
    onChangeDraft((prev) => ({
      ...prev,
      billType: 'courier',
      courier: {
        ...(prev.courier ?? createDefaultCourierDetails()),
        [key]: value,
      },
    }));
  };

  const handleSwitchBillType = (nextType: BillType) => {
    if ((draft.billType ?? 'retail') === nextType) return;
    onChangeDraft((prev) => ({
      ...prev,
      billType: nextType,
      courier:
        nextType === 'courier' ? (prev.courier ?? createDefaultCourierDetails()) : prev.courier,
    }));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Column: Billing Form */}
      <div className="lg:col-span-7 space-y-5">
        {savedBanner && (
          <div
            role="status"
            className="px-4 py-3 bg-[#ECFDF5] border border-[#A7F3D0] rounded-lg text-sm text-[#065F46] font-medium"
          >
            {savedBanner}
          </div>
        )}

        {/* Section 1: Shop & Customer Details */}
        <section
          aria-labelledby="billing-details-heading"
          className="bg-white border border-[#E4E7EC] rounded-xl p-4 sm:p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-[#EEF2F6]">
            <div>
              <h1
                id="billing-details-heading"
                className="text-lg font-bold tracking-tight text-[#0F172A]"
              >
                {isCourier ? 'Create Courier Bill' : 'Create Invoice'}
              </h1>
              <p className="text-xs text-[#526071] mt-0.5">
                {isCourier
                  ? 'Consignment, receiver, tracking AWB & freight charges'
                  : 'Shop, customer, and item details · Totals update automatically'}
              </p>
            </div>
            <div className="flex items-center gap-2.5">
              <div
                role="group"
                aria-label="Bill type"
                className="inline-flex items-center p-1 bg-[#F1F5F9] rounded-lg"
              >
                <button
                  type="button"
                  onClick={() => handleSwitchBillType('retail')}
                  aria-pressed={!isCourier}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                    !isCourier
                      ? 'bg-white text-[#0F172A] shadow-xs'
                      : 'text-[#526071] hover:text-[#0F172A]'
                  }`}
                >
                  <ReceiptText className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Retail Bill</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSwitchBillType('courier')}
                  aria-pressed={isCourier}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                    isCourier
                      ? 'bg-[#0D7A5F] text-white shadow-xs'
                      : 'text-[#526071] hover:text-[#0F172A]'
                  }`}
                >
                  <Package className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Courier Bill</span>
                </button>
              </div>
              <div className="hidden sm:block text-xs text-[#526071] font-mono tabular-nums">
                {draft.invoiceNumber}
              </div>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div className="sm:col-span-7">
              <label
                htmlFor="shop-name"
                className="block text-xs font-medium text-[#334155] mb-1"
              >
                Shop Name <span className="text-[#DC2626]">*</span>
              </label>
              <input
                id="shop-name"
                type="text"
                value={draft.shopName}
                onChange={(e) => handleField('shopName', e.target.value)}
                placeholder="e.g. Kaveri Provision Store"
                aria-invalid={Boolean(errors.shopName)}
                className={`w-full min-h-[42px] px-3 py-2 text-sm bg-white border rounded-lg text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/20 focus:border-[#0D7A5F] ${
                  errors.shopName ? 'border-[#DC2626]' : 'border-[#CBD5E1]'
                }`}
              />
              {errors.shopName && (
                <p role="alert" className="mt-1 text-xs text-[#DC2626]">
                  {errors.shopName}
                </p>
              )}
            </div>

            <div className="sm:col-span-5">
              <label
                htmlFor="shop-phone"
                className="block text-xs font-medium text-[#334155] mb-1"
              >
                Shop Phone
              </label>
              <input
                id="shop-phone"
                type="tel"
                value={draft.shopPhone}
                onChange={(e) => handleField('shopPhone', e.target.value)}
                placeholder="+91 98450 22190"
                className="w-full min-h-[42px] px-3 py-2 text-sm font-mono bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/20 focus:border-[#0D7A5F]"
              />
            </div>

            <div className="sm:col-span-7">
              <label
                htmlFor="shop-address"
                className="block text-xs font-medium text-[#334155] mb-1"
              >
                Shop Address
              </label>
              <input
                id="shop-address"
                type="text"
                value={draft.shopAddress}
                onChange={(e) => handleField('shopAddress', e.target.value)}
                placeholder="Street, Area, City, PIN"
                className="w-full min-h-[42px] px-3 py-2 text-sm bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/20 focus:border-[#0D7A5F]"
              />
            </div>

            <div className="sm:col-span-5">
              <label
                htmlFor="shop-gstin"
                className="block text-xs font-medium text-[#334155] mb-1"
              >
                GSTIN (Optional)
              </label>
              <input
                id="shop-gstin"
                type="text"
                value={draft.shopGstin}
                onChange={(e) => handleField('shopGstin', e.target.value)}
                placeholder="29AABCK4812M1Z4"
                className="w-full min-h-[42px] px-3 py-2 text-sm font-mono bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/20 focus:border-[#0D7A5F]"
              />
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-[#EEF2F6] grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div className="sm:col-span-6">
              <label
                htmlFor="customer-name"
                className="block text-xs font-medium text-[#334155] mb-1"
              >
                {isCourier ? 'Sender Name (From)' : 'Customer Name'}
              </label>
              <input
                id="customer-name"
                type="text"
                value={draft.customerName}
                onChange={(e) => handleField('customerName', e.target.value)}
                placeholder={isCourier ? 'Sender name' : 'Walk-in Customer'}
                className="w-full min-h-[42px] px-3 py-2 text-sm bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/20 focus:border-[#0D7A5F]"
              />
            </div>

            <div className="sm:col-span-6">
              <label
                htmlFor="customer-phone"
                className="block text-xs font-medium text-[#334155] mb-1"
              >
                {isCourier ? 'Sender WhatsApp / Phone' : 'Customer WhatsApp / Phone'}
              </label>
              <input
                id="customer-phone"
                type="tel"
                value={draft.customerPhone}
                onChange={(e) => handleField('customerPhone', e.target.value)}
                placeholder="+91 98XXX XXXXX (optional)"
                className="w-full min-h-[42px] px-3 py-2 text-sm font-mono bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/20 focus:border-[#0D7A5F]"
              />
            </div>

            <div className="sm:col-span-4">
              <label
                htmlFor="invoice-number"
                className="block text-xs font-medium text-[#334155] mb-1"
              >
                Invoice Number
              </label>
              <input
                id="invoice-number"
                type="text"
                value={draft.invoiceNumber}
                onChange={(e) => handleField('invoiceNumber', e.target.value)}
                className="w-full min-h-[42px] px-3 py-2 text-sm font-mono bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/20 focus:border-[#0D7A5F]"
              />
            </div>

            <div className="grid grid-cols-2 sm:contents gap-3">
              <div className="sm:col-span-4">
                <label
                  htmlFor="invoice-date"
                  className="block text-xs font-medium text-[#334155] mb-1"
                >
                  Date
                </label>
                <input
                  id="invoice-date"
                  type="date"
                  value={draft.dateISO}
                  onChange={(e) => handleField('dateISO', e.target.value)}
                  className="w-full min-h-[42px] px-3 py-2 text-sm font-mono bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/20 focus:border-[#0D7A5F]"
                />
              </div>

              <div className="sm:col-span-4">
                <label
                  htmlFor="payment-method"
                  className="block text-xs font-medium text-[#334155] mb-1"
                >
                  Payment
                </label>
                <select
                  id="payment-method"
                  value={draft.paymentMethod}
                  onChange={(e) => handleField('paymentMethod', e.target.value as PaymentMethod)}
                  className="w-full min-h-[42px] px-3 py-2 text-sm bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/20 focus:border-[#0D7A5F]"
                >
                  {PAYMENT_METHODS.map((method) => (
                    <option key={method} value={method}>
                      {method}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </section>

        {/* Courier Consignment Section (shown in Courier Bill mode) */}
        {isCourier && (
          <section
            aria-labelledby="courier-details-heading"
            className="bg-white border border-[#E4E7EC] rounded-xl p-4 sm:p-5 space-y-4"
          >
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#EEF2F6]">
              <div>
                <h2 id="courier-details-heading" className="text-base font-semibold text-[#0F172A]">
                  Courier &amp; Parcel Details
                </h2>
                <p className="text-xs text-[#526071] mt-0.5">
                  Tracking AWB, receiver address, weight &amp; service type
                </p>
              </div>
              <Package className="w-5 h-5 text-[#0D7A5F] shrink-0" aria-hidden="true" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div className="sm:col-span-5">
                <label
                  htmlFor="courier-tracking"
                  className="block text-xs font-medium text-[#334155] mb-1"
                >
                  AWB / Tracking No.
                </label>
                <input
                  id="courier-tracking"
                  type="text"
                  value={courier.trackingNumber}
                  onChange={(e) => handleCourierField('trackingNumber', e.target.value.toUpperCase())}
                  placeholder="e.g. DTDC78451209"
                  className="w-full min-h-[42px] px-3 py-2 text-sm font-mono bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/20 focus:border-[#0D7A5F]"
                />
              </div>

              <div className="sm:col-span-4">
                <label
                  htmlFor="courier-partner"
                  className="block text-xs font-medium text-[#334155] mb-1"
                >
                  Courier Partner
                </label>
                <input
                  id="courier-partner"
                  list="courier-partner-list"
                  type="text"
                  value={courier.courierPartner}
                  onChange={(e) => handleCourierField('courierPartner', e.target.value)}
                  placeholder="DTDC / Blue Dart"
                  className="w-full min-h-[42px] px-3 py-2 text-sm bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/20 focus:border-[#0D7A5F]"
                />
                <datalist id="courier-partner-list">
                  {COURIER_PARTNERS.map((partner) => (
                    <option key={partner} value={partner} />
                  ))}
                </datalist>
              </div>

              <div className="sm:col-span-3">
                <label
                  htmlFor="courier-origin"
                  className="block text-xs font-medium text-[#334155] mb-1"
                >
                  From City
                </label>
                <input
                  id="courier-origin"
                  type="text"
                  value={courier.senderLocation}
                  onChange={(e) => handleCourierField('senderLocation', e.target.value)}
                  placeholder="Origin city"
                  className="w-full min-h-[42px] px-3 py-2 text-sm bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/20 focus:border-[#0D7A5F]"
                />
              </div>

              <div className="sm:col-span-6">
                <label
                  htmlFor="courier-receiver-name"
                  className="block text-xs font-medium text-[#334155] mb-1"
                >
                  Receiver Name (To)
                </label>
                <input
                  id="courier-receiver-name"
                  type="text"
                  value={courier.receiverName}
                  onChange={(e) => handleCourierField('receiverName', e.target.value)}
                  placeholder="Receiver full name"
                  className="w-full min-h-[42px] px-3 py-2 text-sm bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/20 focus:border-[#0D7A5F]"
                />
              </div>

              <div className="sm:col-span-6">
                <label
                  htmlFor="courier-receiver-phone"
                  className="block text-xs font-medium text-[#334155] mb-1"
                >
                  Receiver Phone
                </label>
                <input
                  id="courier-receiver-phone"
                  type="tel"
                  value={courier.receiverPhone}
                  onChange={(e) => handleCourierField('receiverPhone', e.target.value)}
                  placeholder="+91 98XXX XXXXX"
                  className="w-full min-h-[42px] px-3 py-2 text-sm font-mono bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/20 focus:border-[#0D7A5F]"
                />
              </div>

              <div className="sm:col-span-8">
                <label
                  htmlFor="courier-receiver-address"
                  className="block text-xs font-medium text-[#334155] mb-1"
                >
                  Delivery Address
                </label>
                <input
                  id="courier-receiver-address"
                  type="text"
                  value={courier.receiverAddress}
                  onChange={(e) => handleCourierField('receiverAddress', e.target.value)}
                  placeholder="House/Shop, Area, City, State"
                  className="w-full min-h-[42px] px-3 py-2 text-sm bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/20 focus:border-[#0D7A5F]"
                />
              </div>

              <div className="sm:col-span-4">
                <label
                  htmlFor="courier-pincode"
                  className="block text-xs font-medium text-[#334155] mb-1"
                >
                  PIN Code
                </label>
                <input
                  id="courier-pincode"
                  type="text"
                  inputMode="numeric"
                  maxLength={10}
                  value={courier.pincode}
                  onChange={(e) => handleCourierField('pincode', e.target.value)}
                  placeholder="e.g. 560038"
                  className="w-full min-h-[42px] px-3 py-2 text-sm font-mono bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/20 focus:border-[#0D7A5F]"
                />
              </div>

              <div className="grid grid-cols-2 sm:contents gap-3">
                <div className="sm:col-span-3">
                  <label
                    htmlFor="courier-package-type"
                    className="block text-xs font-medium text-[#334155] mb-1"
                  >
                    Package Type
                  </label>
                  <select
                    id="courier-package-type"
                    value={courier.packageType}
                    onChange={(e) =>
                      handleCourierField('packageType', e.target.value as PackageType)
                    }
                    className="w-full min-h-[42px] px-2.5 py-2 text-sm bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/20 focus:border-[#0D7A5F]"
                  >
                    {PACKAGE_TYPES.map((pt) => (
                      <option key={pt} value={pt}>
                        {pt}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-3">
                  <label
                    htmlFor="courier-weight"
                    className="block text-xs font-medium text-[#334155] mb-1"
                  >
                    Weight (kg)
                  </label>
                  <input
                    id="courier-weight"
                    type="text"
                    inputMode="decimal"
                    value={courier.weightKg}
                    onChange={(e) => handleCourierField('weightKg', e.target.value)}
                    placeholder="0.5"
                    className="w-full min-h-[42px] px-3 py-2 text-sm font-mono tabular-nums text-right bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/20 focus:border-[#0D7A5F]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="courier-pieces"
                    className="block text-xs font-medium text-[#334155] mb-1"
                  >
                    Pieces
                  </label>
                  <input
                    id="courier-pieces"
                    type="number"
                    min="1"
                    step="1"
                    value={courier.pieces}
                    onChange={(e) =>
                      handleCourierField(
                        'pieces',
                        Math.max(1, Number.parseInt(e.target.value || '1', 10) || 1)
                      )
                    }
                    className="w-full min-h-[42px] px-2.5 py-2 text-sm font-mono tabular-nums text-right bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/20 focus:border-[#0D7A5F]"
                  />
                </div>

                <div className="sm:col-span-4">
                  <label
                    htmlFor="courier-service"
                    className="block text-xs font-medium text-[#334155] mb-1"
                  >
                    Service
                  </label>
                  <select
                    id="courier-service"
                    value={courier.serviceType}
                    onChange={(e) =>
                      handleCourierField('serviceType', e.target.value as CourierService)
                    }
                    className="w-full min-h-[42px] px-2.5 py-2 text-sm bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/20 focus:border-[#0D7A5F]"
                  >
                    {SERVICE_TYPES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Section 2: Dynamic Line Items Table */}
        <section
          aria-labelledby="items-heading"
          className="bg-white border border-[#E4E7EC] rounded-xl p-4 sm:p-5"
        >
          <div className="flex items-center justify-between gap-4 pb-3.5 border-b border-[#EEF2F6]">
            <div>
              <h2 id="items-heading" className="text-base font-semibold text-[#0F172A]">
                {isCourier ? 'Courier Charges' : 'Line Items'}
              </h2>
              <p className="text-xs text-[#526071] mt-0.5">
                {draft.items.length} {draft.items.length === 1 ? 'item' : 'items'} · Per-item discount or tax supported
              </p>
            </div>
            <button
              type="button"
              onClick={onAddItem}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 text-sm font-medium text-[#0D7A5F] bg-[#ECFDF5] hover:bg-[#D1FAE5] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Add Item</span>
            </button>
          </div>

          {errors.items && (
            <p role="alert" className="mt-3 text-xs font-medium text-[#DC2626]">
              {errors.items}
            </p>
          )}

          {/* Desktop Column Headers */}
          <div className="hidden md:grid md:grid-cols-12 gap-2 pt-3 pb-2 text-xs font-medium text-[#526071] border-b border-[#EEF2F6]">
            <div className="col-span-4">Item Name</div>
            <div className="col-span-1 text-right">Qty</div>
            <div className="col-span-2 text-right">Price ({currencySymbol})</div>
            <div className="col-span-3">Tax / Discount (%)</div>
            <div className="col-span-2 text-right">Amount</div>
          </div>

          <div className="divide-y divide-[#EEF2F6]">
            {draft.items.map((item, idx) => {
              const calc = calculateLineItem(item);
              const rowError = errors.itemRows?.[item.id];
              const rowLabel = item.name.trim() || `Item ${idx + 1}`;
              const nextAdjType: AdjustmentType =
                item.adjustmentType === 'discount' ? 'tax' : 'discount';

              return (
                <div key={item.id} className="py-3 space-y-2.5 md:space-y-0">
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center">
                    {/* Item Name */}
                    <div className="md:col-span-4">
                      <label htmlFor={`item-name-${item.id}`} className="md:sr-only block text-xs font-medium text-[#526071] mb-1">
                        Item {idx + 1} Name
                      </label>
                      <input
                        id={`item-name-${item.id}`}
                        type="text"
                        value={item.name}
                        onChange={(e) => onUpdateItem(item.id, { name: e.target.value })}
                        placeholder="Item name"
                        aria-label={`Item ${idx + 1} name`}
                        aria-invalid={Boolean(rowError)}
                        className={`w-full min-h-[42px] px-3 py-2 text-sm bg-white border rounded-lg text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/20 focus:border-[#0D7A5F] ${
                          rowError ? 'border-[#DC2626]' : 'border-[#CBD5E1]'
                        }`}
                      />
                    </div>

                    {/* Qty + Price (paired on mobile) */}
                    <div className="grid grid-cols-2 md:contents gap-2">
                      <div className="md:col-span-1">
                        <label htmlFor={`item-qty-${item.id}`} className="md:sr-only block text-xs font-medium text-[#526071] mb-1">
                          Qty
                        </label>
                        <input
                          id={`item-qty-${item.id}`}
                          type="number"
                          min="0"
                          step="1"
                          value={item.quantity === 0 ? '' : item.quantity}
                          onChange={(e) =>
                            onUpdateItem(item.id, {
                              quantity: e.target.value === '' ? 0 : Number(e.target.value),
                            })
                          }
                          aria-label={`Item ${idx + 1} quantity`}
                          className="w-full min-h-[42px] px-2 py-2 text-sm font-mono tabular-nums text-right bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/20 focus:border-[#0D7A5F]"
                        />
                      </div>

                      <div className="md:col-span-2">
                        <label htmlFor={`item-price-${item.id}`} className="md:sr-only block text-xs font-medium text-[#526071] mb-1">
                          Price ({currencySymbol})
                        </label>
                        <input
                          id={`item-price-${item.id}`}
                          type="number"
                          min="0"
                          step="0.01"
                          value={item.price === 0 ? '' : item.price}
                          onChange={(e) =>
                            onUpdateItem(item.id, {
                              price: e.target.value === '' ? 0 : Number(e.target.value),
                            })
                          }
                          placeholder="0.00"
                          aria-label={`Item ${idx + 1} price`}
                          className="w-full min-h-[42px] px-2.5 py-2 text-sm font-mono tabular-nums text-right bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/20 focus:border-[#0D7A5F]"
                        />
                      </div>
                    </div>

                    {/* 1-Click Tax / Discount Toggle + Percent */}
                    <div className="md:col-span-3">
                      <label htmlFor={`item-adj-${item.id}`} className="md:sr-only block text-xs font-medium text-[#526071] mb-1">
                        Tax or Discount (%)
                      </label>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onUpdateItem(item.id, { adjustmentType: nextAdjType })}
                          aria-label={`Switch item ${idx + 1} adjustment type, currently ${item.adjustmentType}`}
                          className={`min-h-[42px] px-2.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                            item.adjustmentType === 'discount'
                              ? 'bg-[#F8FAFC] text-[#334155] border-[#CBD5E1] hover:bg-[#F1F5F9]'
                              : 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A] hover:bg-[#FEF3C7]'
                          }`}
                        >
                          {item.adjustmentType === 'discount' ? '-Disc' : '+Tax'}
                        </button>
                        <div className="relative flex-1 min-w-0">
                          <input
                            id={`item-adj-${item.id}`}
                            type="number"
                            min="0"
                            max="100"
                            step="0.5"
                            value={item.adjustmentPercent === 0 ? '' : item.adjustmentPercent}
                            onChange={(e) =>
                              onUpdateItem(item.id, {
                                adjustmentPercent:
                                  e.target.value === '' ? 0 : Number(e.target.value),
                              })
                            }
                            placeholder="0"
                            aria-label={`Item ${idx + 1} adjustment percent`}
                            className="w-full min-h-[42px] pl-2 pr-6 py-2 text-sm font-mono tabular-nums text-right bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/20 focus:border-[#0D7A5F]"
                          />
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-xs text-[#64748B] font-mono"
                          >
                            %
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Line Total + Delete */}
                    <div className="md:col-span-2 flex items-center justify-between md:justify-end gap-1.5 pt-1 md:pt-0">
                      <span className="md:hidden text-xs text-[#526071]">Line Total</span>
                      <div className="flex items-center gap-1">
                        <span
                          data-testid={`line-total-${idx}`}
                          className="text-sm font-mono font-semibold tabular-nums text-[#0F172A]"
                        >
                          {formatCurrency(calc.lineTotal, draft.currency)}
                        </span>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.id)}
                          aria-label={`Remove ${rowLabel}`}
                          disabled={draft.items.length === 1}
                          className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg text-[#64748B] hover:text-[#DC2626] hover:bg-[#FEF2F2] disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-[#64748B] transition-colors"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {rowError && (
                    <p role="alert" className="text-xs text-[#DC2626] md:pt-1">
                      {rowError}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Section 3: GST Toggle, Notes & Totals Summary */}
        <section
          aria-labelledby="totals-heading"
          className="bg-white border border-[#E4E7EC] rounded-xl p-4 sm:p-5"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left: GST Toggle & Notes */}
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 id="totals-heading" className="text-sm font-semibold text-[#0F172A]">
                    Apply GST
                  </h2>
                  <p className="text-xs text-[#526071] mt-0.5">
                    Splits automatically into CGST and SGST on bill
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={draft.gstEnabled}
                  aria-label="Toggle GST calculation"
                  onClick={() => handleField('gstEnabled', !draft.gstEnabled)}
                  className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0D7A5F] ${
                    draft.gstEnabled ? 'bg-[#0D7A5F]' : 'bg-[#CBD5E1]'
                  }`}
                >
                  <span
                    className={`inline-block h-5 w-5 rounded-full bg-white shadow-xs transition-transform ${
                      draft.gstEnabled ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              {draft.gstEnabled && (
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {GST_PRESETS.map((rate) => (
                      <button
                        key={rate}
                        type="button"
                        onClick={() => handleField('gstRate', rate)}
                        className={`min-h-[38px] px-3 py-1.5 text-xs font-mono font-medium rounded-lg border transition-colors ${
                          draft.gstRate === rate
                            ? 'bg-[#0F172A] text-white border-[#0F172A]'
                            : 'bg-white text-[#334155] border-[#CBD5E1] hover:bg-[#F8FAFC]'
                        }`}
                      >
                        {rate}%
                      </button>
                    ))}
                    <div className="flex items-center gap-1">
                      <label htmlFor="custom-gst-rate" className="sr-only">
                        Custom GST percentage
                      </label>
                      <input
                        id="custom-gst-rate"
                        type="number"
                        min="0"
                        max="100"
                        step="0.5"
                        value={draft.gstRate}
                        onChange={(e) =>
                          handleField('gstRate', e.target.value === '' ? 0 : Number(e.target.value))
                        }
                        className="w-16 min-h-[38px] px-2 py-1.5 text-xs font-mono tabular-nums text-right border border-[#CBD5E1] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#0D7A5F]"
                      />
                      <span className="text-xs text-[#526071]">%</span>
                    </div>
                  </div>
                </div>
              )}

              <div>
                <label htmlFor="invoice-notes" className="block text-xs font-medium text-[#334155] mb-1">
                  Bill Footer Note
                </label>
                <textarea
                  id="invoice-notes"
                  rows={2}
                  value={draft.notes}
                  onChange={(e) => handleField('notes', e.target.value)}
                  placeholder="Return policy or thank-you message"
                  className="w-full px-3 py-2 text-sm bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/20 focus:border-[#0D7A5F]"
                />
              </div>
            </div>

            {/* Right: Calculated Totals Breakdown */}
            <div className="md:border-l md:border-[#EEF2F6] md:pl-6 flex flex-col justify-between space-y-3">
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-[#526071]">
                  <span>Gross Subtotal</span>
                  <span className="font-mono tabular-nums">
                    {formatCurrency(totals.grossSubtotal, draft.currency)}
                  </span>
                </div>

                {totals.totalItemDiscount > 0 && (
                  <div className="flex justify-between text-[#0D7A5F]">
                    <span>Item Discounts</span>
                    <span className="font-mono tabular-nums">
                      -{formatCurrency(totals.totalItemDiscount, draft.currency)}
                    </span>
                  </div>
                )}

                {totals.totalItemTax > 0 && (
                  <div className="flex justify-between text-[#526071]">
                    <span>Item Taxes</span>
                    <span className="font-mono tabular-nums">
                      +{formatCurrency(totals.totalItemTax, draft.currency)}
                    </span>
                  </div>
                )}

                <div className="flex justify-between font-medium text-[#0F172A] pt-2 border-t border-[#EEF2F6]">
                  <span>Subtotal</span>
                  <span data-testid="editor-subtotal" className="font-mono tabular-nums">
                    {formatCurrency(totals.taxableSubtotal, draft.currency)}
                  </span>
                </div>

                <div className="flex justify-between text-[#526071]">
                  <span>
                    {draft.gstEnabled ? `GST (${draft.gstRate}%)` : 'GST (Off)'}
                  </span>
                  <span data-testid="editor-gst" className="font-mono tabular-nums">
                    {formatCurrency(totals.gstAmount, draft.currency)}
                  </span>
                </div>

                {draft.gstEnabled && draft.gstRate > 0 && (
                  <div className="text-xs text-[#64748B] flex justify-between">
                    <span>
                      CGST {draft.gstRate / 2}% + SGST {draft.gstRate / 2}%
                    </span>
                    <span className="font-mono tabular-nums">
                      {formatCurrency(totals.cgstAmount, draft.currency)} +{' '}
                      {formatCurrency(totals.sgstAmount, draft.currency)}
                    </span>
                  </div>
                )}
              </div>

              <div className="pt-3 border-t-2 border-[#0F172A] flex items-baseline justify-between gap-2">
                <span className="text-base font-bold text-[#0F172A]">Grand Total</span>
                <span
                  data-testid="editor-grand-total"
                  className="text-2xl font-mono font-bold tabular-nums text-[#0F172A]"
                >
                  {formatCurrency(totals.grandTotal, draft.currency)}
                </span>
              </div>
            </div>
          </div>

          {/* Primary Action Bar */}
          <div className="mt-5 pt-4 border-t border-[#EEF2F6] flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              type="button"
              onClick={onGenerateAndPrint}
              className="flex-1 inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-2.5 text-sm font-semibold text-white bg-[#0D7A5F] hover:bg-[#095E49] active:scale-[0.99] rounded-lg transition-all whitespace-nowrap"
            >
              <Printer className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                {isCourier ? 'Generate & Print Courier Bill' : 'Generate & Print Invoice'}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenWhatsApp}
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-2.5 text-sm font-semibold text-[#15803D] bg-[#F0FDF4] hover:bg-[#DCFCE7] border border-[#BBF7D0] active:scale-[0.99] rounded-lg transition-all whitespace-nowrap"
            >
              <Share2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Share on WhatsApp</span>
            </button>

            <button
              type="button"
              onClick={onSaveOnly}
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-2.5 text-sm font-medium text-[#334155] bg-white hover:bg-[#F8FAFC] border border-[#CBD5E1] active:scale-[0.99] rounded-lg transition-all whitespace-nowrap"
            >
              <Save className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Save to History</span>
            </button>
          </div>
        </section>
      </div>

      {/* Right Column: Live Print Preview */}
      <aside
        aria-label="Live invoice print preview"
        className="lg:col-span-5 lg:sticky lg:top-20 space-y-3"
      >
        <div className="bg-white border border-[#E4E7EC] rounded-xl p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3.5 border-b border-[#EEF2F6]">
            <div>
              <h2 className="text-sm font-semibold text-[#0F172A]">Live Print Preview</h2>
              <p className="text-xs text-[#526071] mt-0.5">
                Paper format
              </p>
            </div>

            <div className="flex items-center gap-2">
              <div
                role="group"
                aria-label="Print paper format"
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
                    onClick={() => onChangePrintFormat(opt.id)}
                    aria-pressed={printFormat === opt.id}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      printFormat === opt.id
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
                onClick={onGenerateAndPrint}
                aria-label="Quick print current invoice"
                className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-[#0D7A5F] bg-[#ECFDF5] hover:bg-[#D1FAE5] transition-colors"
              >
                <Printer className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="mt-4 bg-[#F7F8FA] rounded-lg p-3 sm:p-4 overflow-x-auto">
            <InvoicePreview draft={draft} totals={totals} format={printFormat} />
          </div>
        </div>
      </aside>
    </div>
  );
}
