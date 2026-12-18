import type { JagannathIconStyle } from '../components/JagannathLogo';
import type { SavedInvoice, ShopProfile } from '../types/invoice';

export interface BillDeskBackupPayload {
  app: 'BillDesk';
  version: 1;
  exportedAtISO: string;
  profile: ShopProfile;
  invoices: SavedInvoice[];
  iconStyle?: JagannathIconStyle;
}

export type ParseBackupResult =
  | { ok: true; data: BillDeskBackupPayload }
  | { ok: false; error: string };

const ALLOWED_ICON_STYLES = new Set<string>([
  'emerald-gold',
  'pattachitra',
  'minimal-flat',
  '3d-clay',
  'css',
]);

export function buildBackupPayload(
  profile: ShopProfile,
  invoices: SavedInvoice[],
  iconStyle?: JagannathIconStyle
): BillDeskBackupPayload {
  return {
    app: 'BillDesk',
    version: 1,
    exportedAtISO: new Date().toISOString(),
    profile,
    invoices,
    ...(iconStyle ? { iconStyle } : {}),
  };
}

export function parseAndValidateBackup(rawJson: string): ParseBackupResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { ok: false, error: 'Selected file is not valid JSON.' };
  }

  if (!parsed || typeof parsed !== 'object') {
    return { ok: false, error: 'Invalid backup file format.' };
  }

  const candidate = parsed as Record<string, unknown>;
  if (candidate.app !== 'BillDesk' || candidate.version !== 1) {
    return { ok: false, error: 'This file is not a supported BillDesk backup.' };
  }

  const profile = candidate.profile;
  if (
    !profile ||
    typeof profile !== 'object' ||
    typeof (profile as Record<string, unknown>).shopName !== 'string'
  ) {
    return { ok: false, error: 'Backup is missing valid shop profile details.' };
  }

  if (!Array.isArray(candidate.invoices)) {
    return { ok: false, error: 'Backup is missing valid sales history records.' };
  }

  for (const inv of candidate.invoices) {
    if (!inv || typeof inv !== 'object') {
      return { ok: false, error: 'Backup contains an invalid invoice entry.' };
    }
    const row = inv as Record<string, unknown>;
    const totals = row.totals as Record<string, unknown> | undefined;
    if (
      typeof row.id !== 'string' ||
      typeof row.invoiceNumber !== 'string' ||
      !Array.isArray(row.items) ||
      !totals ||
      typeof totals.grandTotal !== 'number'
    ) {
      return { ok: false, error: 'Backup contains incomplete invoice data.' };
    }
  }

  const rawIcon = candidate.iconStyle;
  const iconStyle =
    typeof rawIcon === 'string' && ALLOWED_ICON_STYLES.has(rawIcon)
      ? (rawIcon as JagannathIconStyle)
      : undefined;

  return {
    ok: true,
    data: {
      app: 'BillDesk',
      version: 1,
      exportedAtISO:
        typeof candidate.exportedAtISO === 'string'
          ? candidate.exportedAtISO
          : new Date().toISOString(),
      profile: profile as ShopProfile,
      invoices: candidate.invoices as SavedInvoice[],
      iconStyle,
    },
  };
}

export function escapeCsvCell(value: string | number | boolean): string {
  const str = String(value);
  // Prevent spreadsheet formula injection when opened in Microsoft Excel
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function buildSalesCsv(invoices: SavedInvoice[]): string {
  const header = [
    'Invoice #',
    'Bill Type',
    'Date',
    'Customer / Sender Name',
    'Customer Phone',
    'Payment Mode',
    'GST Applied',
    'GST Rate (%)',
    'Subtotal',
    'GST Amount',
    'Grand Total',
    'Item Count',
    'Currency',
    'AWB / Tracking #',
    'Courier Partner',
    'Receiver Name',
    'Receiver Phone',
    'PIN Code',
    'Weight (kg)',
    'Service',
  ];

  const rows = invoices.map((inv) => {
    const isCourier = inv.billType === 'courier';
    return [
      inv.invoiceNumber,
      isCourier ? 'Courier' : 'Retail',
      inv.dateISO,
      inv.customerName.trim() || 'Walk-in Customer',
      inv.customerPhone.trim(),
      inv.paymentMethod,
      inv.gstEnabled ? 'Yes' : 'No',
      inv.gstEnabled ? inv.gstRate : 0,
      inv.totals.taxableSubtotal.toFixed(2),
      inv.totals.gstAmount.toFixed(2),
      inv.totals.grandTotal.toFixed(2),
      inv.items.length,
      inv.currency,
      isCourier ? inv.courier?.trackingNumber.trim() ?? '' : '',
      isCourier ? inv.courier?.courierPartner.trim() ?? '' : '',
      isCourier ? inv.courier?.receiverName.trim() ?? '' : '',
      isCourier ? inv.courier?.receiverPhone.trim() ?? '' : '',
      isCourier ? inv.courier?.pincode.trim() ?? '' : '',
      isCourier ? inv.courier?.weightKg.trim() ?? '' : '',
      isCourier ? inv.courier?.serviceType ?? '' : '',
    ];
  });

  return [header, ...rows].map((row) => row.map(escapeCsvCell).join(',')).join('\r\n');
}

export function triggerFileDownload(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
