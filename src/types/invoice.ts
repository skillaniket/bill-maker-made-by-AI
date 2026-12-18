export type AdjustmentType = 'discount' | 'tax';

export type PrintFormat = 'a4' | 'thermal-80' | 'thermal-58';

export type PaymentMethod = 'Cash' | 'UPI' | 'Card' | 'Bank Transfer';

export type CurrencyCode = 'INR' | 'USD' | 'EUR' | 'GBP';

export interface ShopProfile {
  shopName: string;
  address: string;
  phone: string;
  gstin: string;
  invoicePrefix: string;
  currency: CurrencyCode;
  defaultGstEnabled: boolean;
  defaultGstRate: number;
  defaultPrintFormat: PrintFormat;
  footerNote: string;
}

export interface InvoiceItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
  adjustmentType: AdjustmentType;
  adjustmentPercent: number;
}

export interface LineItemCalculation {
  baseAmount: number;
  discountAmount: number;
  taxAmount: number;
  lineTotal: number;
}

export interface InvoiceTotals {
  grossSubtotal: number;
  totalItemDiscount: number;
  totalItemTax: number;
  taxableSubtotal: number;
  gstAmount: number;
  cgstAmount: number;
  sgstAmount: number;
  grandTotal: number;
}

export type BillType = 'retail' | 'courier';

export type PackageType = 'Document' | 'Parcel' | 'Box' | 'Fragile';

export type CourierService = 'Standard' | 'Express' | 'Next Day' | 'COD';

export interface CourierDetails {
  trackingNumber: string;
  courierPartner: string;
  senderLocation: string;
  receiverName: string;
  receiverPhone: string;
  receiverAddress: string;
  pincode: string;
  packageType: PackageType;
  weightKg: string;
  pieces: number;
  serviceType: CourierService;
}

export interface InvoiceDraft {
  id: string;
  invoiceNumber: string;
  dateISO: string;
  billType?: BillType;
  courier?: CourierDetails;
  shopName: string;
  shopAddress: string;
  shopPhone: string;
  shopGstin: string;
  customerName: string;
  customerPhone: string;
  paymentMethod: PaymentMethod;
  currency: CurrencyCode;
  items: InvoiceItem[];
  gstEnabled: boolean;
  gstRate: number;
  notes: string;
}

export interface SavedInvoice extends InvoiceDraft {
  totals: InvoiceTotals;
  savedAtISO: string;
}

export interface ValidationErrors {
  shopName?: string;
  items?: string;
  itemRows?: Record<string, string>;
}
