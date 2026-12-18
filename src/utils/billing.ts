import type {
  CourierDetails,
  CurrencyCode,
  InvoiceDraft,
  InvoiceItem,
  InvoiceTotals,
  LineItemCalculation,
  SavedInvoice,
  ValidationErrors,
} from '../types/invoice';

const CURRENCY_META: Record<CurrencyCode, { symbol: string; locale: string }> = {
  INR: { symbol: '₹', locale: 'en-IN' },
  USD: { symbol: '$', locale: 'en-US' },
  EUR: { symbol: '€', locale: 'de-DE' },
  GBP: { symbol: '£', locale: 'en-GB' },
};

export function roundMoney(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function getCurrencySymbol(currency: CurrencyCode): string {
  return CURRENCY_META[currency]?.symbol ?? '₹';
}

export function formatCurrency(amount: number, currency: CurrencyCode = 'INR'): string {
  const safe = roundMoney(amount);
  const meta = CURRENCY_META[currency] ?? CURRENCY_META.INR;
  const formatted = safe.toLocaleString(meta.locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${meta.symbol}${formatted}`;
}

export function calculateLineItem(item: InvoiceItem): LineItemCalculation {
  const qty = Number.isFinite(item.quantity) && item.quantity > 0 ? item.quantity : 0;
  const price = Number.isFinite(item.price) && item.price >= 0 ? item.price : 0;
  const pctRaw = Number.isFinite(item.adjustmentPercent) && item.adjustmentPercent > 0 ? item.adjustmentPercent : 0;
  const pct = item.adjustmentType === 'discount' ? Math.min(pctRaw, 100) : Math.min(pctRaw, 200);

  const baseAmount = roundMoney(qty * price);

  if (item.adjustmentType === 'discount') {
    const discountAmount = roundMoney((baseAmount * pct) / 100);
    const lineTotal = roundMoney(Math.max(0, baseAmount - discountAmount));
    return { baseAmount, discountAmount, taxAmount: 0, lineTotal };
  }

  const taxAmount = roundMoney((baseAmount * pct) / 100);
  const lineTotal = roundMoney(baseAmount + taxAmount);
  return { baseAmount, discountAmount: 0, taxAmount, lineTotal };
}

export function calculateInvoiceTotals(
  items: InvoiceItem[],
  gstEnabled: boolean,
  gstRate: number
): InvoiceTotals {
  let grossSubtotal = 0;
  let totalItemDiscount = 0;
  let totalItemTax = 0;
  let taxableSubtotal = 0;

  for (const item of items) {
    const calc = calculateLineItem(item);
    grossSubtotal = roundMoney(grossSubtotal + calc.baseAmount);
    totalItemDiscount = roundMoney(totalItemDiscount + calc.discountAmount);
    totalItemTax = roundMoney(totalItemTax + calc.taxAmount);
    taxableSubtotal = roundMoney(taxableSubtotal + calc.lineTotal);
  }

  const safeGstRate = gstEnabled && Number.isFinite(gstRate) && gstRate > 0 ? Math.min(gstRate, 100) : 0;
  const gstAmount = safeGstRate > 0 ? roundMoney((taxableSubtotal * safeGstRate) / 100) : 0;
  const cgstAmount = roundMoney(gstAmount / 2);
  const sgstAmount = roundMoney(gstAmount - cgstAmount);
  const grandTotal = roundMoney(taxableSubtotal + gstAmount);

  return {
    grossSubtotal,
    totalItemDiscount,
    totalItemTax,
    taxableSubtotal,
    gstAmount,
    cgstAmount,
    sgstAmount,
    grandTotal,
  };
}

export function validateInvoiceDraft(draft: InvoiceDraft): ValidationErrors {
  const errors: ValidationErrors = {};

  if (!draft.shopName.trim()) {
    errors.shopName = 'Enter your shop name before generating the invoice.';
  }

  if (!draft.items || draft.items.length === 0) {
    errors.items = 'Add at least one item to generate an invoice.';
    return errors;
  }

  const itemRows: Record<string, string> = {};
  let validItemCount = 0;

  for (const item of draft.items) {
    const trimmedName = item.name.trim();
    if (!trimmedName) {
      itemRows[item.id] = 'Item name is required.';
    } else if (!Number.isFinite(item.quantity) || item.quantity <= 0) {
      itemRows[item.id] = 'Quantity must be greater than 0.';
    } else if (!Number.isFinite(item.price) || item.price < 0) {
      itemRows[item.id] = 'Price cannot be negative.';
    } else {
      validItemCount += 1;
    }
  }

  if (Object.keys(itemRows).length > 0) {
    errors.itemRows = itemRows;
  }

  if (validItemCount === 0 && !errors.items) {
    errors.items = 'Complete at least one valid line item.';
  }

  return errors;
}

export function hasValidationErrors(errors: ValidationErrors): boolean {
  return Boolean(
    errors.shopName ||
      errors.items ||
      (errors.itemRows && Object.keys(errors.itemRows).length > 0)
  );
}

export function formatInvoiceDate(dateISO: string): string {
  const date = new Date(dateISO);
  if (Number.isNaN(date.getTime())) return dateISO;
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatInvoiceDateTime(dateISO: string): string {
  const date = new Date(dateISO);
  if (Number.isNaN(date.getTime())) return dateISO;
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatWhatsAppMessage(draft: InvoiceDraft, totals: InvoiceTotals): string {
  const lines: string[] = [];
  const shopTitle = draft.shopName.trim() || 'Shop Invoice';
  lines.push(`*${shopTitle}*`);
  if (draft.shopAddress.trim()) {
    lines.push(draft.shopAddress.trim());
  }
  if (draft.shopPhone.trim()) {
    lines.push(`Ph: ${draft.shopPhone.trim()}`);
  }
  if (draft.shopGstin.trim()) {
    lines.push(`GSTIN: ${draft.shopGstin.trim()}`);
  }

  lines.push('------------------------');
  const isCourier = draft.billType === 'courier';
  lines.push(`${isCourier ? 'Courier Bill' : 'Invoice'}: *${draft.invoiceNumber}*`);
  lines.push(`Date: ${formatInvoiceDate(draft.dateISO)}`);
  if (isCourier && draft.courier) {
    if (draft.courier.courierPartner.trim()) {
      lines.push(`Courier: ${draft.courier.courierPartner.trim()}`);
    }
    if (draft.courier.trackingNumber.trim()) {
      lines.push(`AWB / Tracking: *${draft.courier.trackingNumber.trim()}*`);
    }
    if (draft.customerName.trim()) {
      lines.push(`Sender: ${draft.customerName.trim()}`);
    }
    if (draft.courier.senderLocation.trim()) {
      lines.push(`From: ${draft.courier.senderLocation.trim()}`);
    }
    const receiverLine = [
      draft.courier.receiverName.trim(),
      draft.courier.receiverPhone.trim(),
    ]
      .filter(Boolean)
      .join(' · ');
    if (receiverLine) {
      lines.push(`Ship To: ${receiverLine}`);
    }
    const destLine = [
      draft.courier.receiverAddress.trim(),
      draft.courier.pincode.trim() ? `PIN ${draft.courier.pincode.trim()}` : '',
    ]
      .filter(Boolean)
      .join(', ');
    if (destLine) {
      lines.push(`Address: ${destLine}`);
    }
    const pkgParts = [
      draft.courier.packageType,
      draft.courier.weightKg.trim() ? `${draft.courier.weightKg.trim()} kg` : '',
      draft.courier.pieces > 1 ? `${draft.courier.pieces} pcs` : '',
      draft.courier.serviceType,
    ].filter(Boolean);
    if (pkgParts.length > 0) {
      lines.push(`Package: ${pkgParts.join(' · ')}`);
    }
  } else if (draft.customerName.trim()) {
    lines.push(`Customer: ${draft.customerName.trim()}`);
  }
  lines.push(`Payment: ${draft.paymentMethod}`);
  lines.push('------------------------');

  draft.items.forEach((item, index) => {
    const calc = calculateLineItem(item);
    const adjNote =
      item.adjustmentPercent > 0
        ? item.adjustmentType === 'discount'
          ? ` (-${item.adjustmentPercent}% disc)`
          : ` (+${item.adjustmentPercent}% tax)`
        : '';
    lines.push(
      `${index + 1}. ${item.name.trim()} (${item.quantity} x ${formatCurrency(item.price, draft.currency)})${adjNote} = ${formatCurrency(calc.lineTotal, draft.currency)}`
    );
  });

  lines.push('------------------------');
  lines.push(`Subtotal: ${formatCurrency(totals.taxableSubtotal, draft.currency)}`);
  if (totals.totalItemDiscount > 0) {
    lines.push(`Item Discounts: -${formatCurrency(totals.totalItemDiscount, draft.currency)}`);
  }
  if (draft.gstEnabled && draft.gstRate > 0) {
    lines.push(`GST (${draft.gstRate}%): ${formatCurrency(totals.gstAmount, draft.currency)}`);
  }
  lines.push(`*Grand Total: ${formatCurrency(totals.grandTotal, draft.currency)}*`);

  if (draft.notes.trim()) {
    lines.push('');
    lines.push(draft.notes.trim());
  }

  return lines.join('\n');
}

export function buildWhatsAppUrl(message: string, phone?: string): string {
  const digitsOnly = (phone ?? '').replace(/[^\d]/g, '');
  const encoded = encodeURIComponent(message);
  if (digitsOnly.length >= 7) {
    return `https://wa.me/${digitsOnly}?text=${encoded}`;
  }
  return `https://wa.me/?text=${encoded}`;
}

export function getNextInvoiceNumber(prefix: string, existing: SavedInvoice[]): string {
  const cleanPrefix = prefix.trim() || 'INV-';
  let maxNum = 1000;

  for (const inv of existing) {
    const match = inv.invoiceNumber.match(/(\d+)$/);
    if (match) {
      const parsed = Number.parseInt(match[1], 10);
      if (Number.isFinite(parsed) && parsed > maxNum) {
        maxNum = parsed;
      }
    }
  }

  return `${cleanPrefix}${maxNum + 1}`;
}

export function createEmptyItem(id: string): InvoiceItem {
  return {
    id,
    name: '',
    quantity: 1,
    price: 0,
    adjustmentType: 'discount',
    adjustmentPercent: 0,
  };
}

export function createDefaultCourierDetails(): CourierDetails {
  return {
    trackingNumber: '',
    courierPartner: '',
    senderLocation: '',
    receiverName: '',
    receiverPhone: '',
    receiverAddress: '',
    pincode: '',
    packageType: 'Parcel',
    weightKg: '',
    pieces: 1,
    serviceType: 'Standard',
  };
}
